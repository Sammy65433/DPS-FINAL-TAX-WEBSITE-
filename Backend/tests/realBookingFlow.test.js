import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import dns from "node:dns";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import dotenv from "dotenv";
import { ObjectId } from "mongodb";

const testsDir = path.dirname(fileURLToPath(import.meta.url));
const workspace = path.resolve(testsDir, "../../../..");
const DPS_BACKEND = path.join(workspace, "DPSTAX-website-ideas/DPS-FINAL-TAX/Backend");
const CRM_BACKEND = path.join(workspace, "Textellent-Sample-App/backend");

const dpsEnv = dotenv.parse(fs.readFileSync(path.join(DPS_BACKEND, ".env")));
const crmEnv = dotenv.parse(fs.readFileSync(path.join(CRM_BACKEND, ".env")));

for (const [name, value] of Object.entries({
    "DPS MONGODB_URI": dpsEnv.MONGODB_URI,
    "DPS DPS_STAFF_API_KEY": dpsEnv.DPS_STAFF_API_KEY,
    "CRM MONGODB_URI": crmEnv.MONGODB_URI,
    "CRM DPS_STAFF_API_KEY": crmEnv.DPS_STAFF_API_KEY,
    "CRM JWT_SECRET": crmEnv.JWT_SECRET,
})) {
    assert.ok(value, `${name} is required for the real integration test`);
}
assert.equal(
    dpsEnv.DPS_STAFF_API_KEY,
    crmEnv.DPS_STAFF_API_KEY,
    "DPS and CRM must use the same staff API key"
);

let dpsServer;
let crmServer;
let mongoClient;
let mongoose;
let Contact;
let runId = "";
let taxId = "";
let realtyId = "";
let blockId = "";
let contactId = "";

// Work around this development machine's intermittent getaddrinfo failures.
// This changes DNS resolution only; all database/API operations remain real.
const originalLookup = dns.lookup;
function installDnsFallback() {
    dns.setServers(["8.8.8.8", "1.1.1.1"]);
    dns.lookup = (hostname, options, callback) => {
        const opts = typeof options === "function" ? {} : options;
        const cb = typeof options === "function" ? options : callback;

        originalLookup(hostname, options, (error, address, family) => {
            if (!error) return cb(null, address, family);

            dns.resolve4(hostname, (resolveError, addresses) => {
                if (resolveError || !addresses?.length) return cb(error);
                if (opts?.all) {
                    return cb(null, [{ address: addresses[0], family: 4 }]);
                }
                return cb(null, addresses[0], 4);
            });
        });
    };
}

async function listen(app) {
    const server = app.listen(0, "127.0.0.1");
    await new Promise((resolve, reject) => {
        server.once("listening", resolve);
        server.once("error", reject);
    });
    return server;
}

function serverUrl(server) {
    return `http://127.0.0.1:${server.address().port}`;
}

async function closeServer(server) {
    if (!server) return;
    await new Promise((resolve) => server.close(resolve));
}

function dateAfter(days) {
    const date = new Date();
    date.setUTCDate(date.getUTCDate() + days);
    return date.toISOString().slice(0, 10);
}

test(
    "real MongoDB booking flow works through DPS and the real CRM proxies",
    { timeout: 180_000 },
    async () => {
        let db;

        try {
            installDnsFallback();

            // Import the actual DPS application with its real MongoDB URI.
            process.env.MONGODB_URI = dpsEnv.MONGODB_URI;
            process.env.JWT_SECRET = dpsEnv.JWT_SECRET;
            process.env.DPS_STAFF_API_KEY = dpsEnv.DPS_STAFF_API_KEY;
            process.env.RESEND_API_KEY = ""; // no test emails; DB/API stay real

            const { default: dpsApp } = await import(
                pathToFileURL(path.join(DPS_BACKEND, "app.js")).href
            );
            const mongo = await import(
                pathToFileURL(path.join(DPS_BACKEND, "config/mongo.js")).href
            );
            mongoClient = mongo.mongoClient;
            db = await mongo.getDatabase();
            dpsServer = await listen(dpsApp);
            const dpsUrl = serverUrl(dpsServer);

            // Import the actual CRM application and real CRM MongoDB connection.
            process.env.MONGODB_URI = crmEnv.MONGODB_URI;
            process.env.JWT_SECRET = crmEnv.JWT_SECRET;
            process.env.DPS_STAFF_API_KEY = crmEnv.DPS_STAFF_API_KEY;
            process.env.DPS_API_URL = dpsUrl;
            process.env.CRM_DISABLE_SCHEDULERS = "true";
            // CRM modules construct their own real client at import time. No
            // schedulers or email-sending CRM actions are run by this test.
            process.env.RESEND_API_KEY = crmEnv.RESEND_API_KEY;

            const { default: crmApp } = await import(
                pathToFileURL(path.join(CRM_BACKEND, "server.js")).href
            );
            const crmRequire = createRequire(path.join(CRM_BACKEND, "package.json"));
            mongoose = crmRequire("mongoose");
            await mongoose.connection.asPromise();

            const { default: User } = await import(
                pathToFileURL(path.join(CRM_BACKEND, "models/User.js")).href
            );
            ({ default: Contact } = await import(
                pathToFileURL(path.join(CRM_BACKEND, "models/Contact.js")).href
            ));

            const staffUser = await User.findOne({
                active: true,
                role: { $in: ["admin", "staff"] },
            }).sort({ role: 1 });
            assert.ok(staffUser, "An active real CRM staff account is required");

            const jwt = crmRequire("jsonwebtoken");
            const crmToken = jwt.sign(
                { id: String(staffUser._id), role: staffUser.role },
                crmEnv.JWT_SECRET,
                { expiresIn: "10m" }
            );

            crmServer = await listen(crmApp);
            const crmUrl = serverUrl(crmServer);

            async function request(base, route, options = {}) {
                const headers = { ...(options.headers || {}) };
                if (options.body !== undefined) {
                    headers["Content-Type"] = "application/json";
                }
                if (options.crmAuth) {
                    headers.Authorization = `Bearer ${crmToken}`;
                }
                if (options.dpsStaffAuth) {
                    headers["X-DPS-Staff-Key"] = dpsEnv.DPS_STAFF_API_KEY;
                }

                const response = await fetch(`${base}${route}`, {
                    method: options.method || "GET",
                    headers,
                    body: options.body === undefined
                        ? undefined
                        : JSON.stringify(options.body),
                });
                const text = await response.text();
                let data;
                try {
                    data = JSON.parse(text);
                } catch {
                    data = text;
                }
                return { status: response.status, data };
            }

            async function findSlot(preparer, duration) {
                for (let offset = 45; offset < 65; offset += 1) {
                    const date = dateAfter(offset);
                    const query = new URLSearchParams({
                        date,
                        preparer,
                        duration_minutes: String(duration),
                    });
                    const result = await request(
                        dpsUrl,
                        `/api/appointments/availability?${query}`
                    );
                    if (
                        result.status === 200 &&
                        Array.isArray(result.data.availableTimes) &&
                        result.data.availableTimes.length > 0
                    ) {
                        return { date, time: result.data.availableTimes[0] };
                    }
                }
                assert.fail(`No real availability found for ${preparer}`);
            }

            runId = `REAL-BOOKING-TEST-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`;
            const taxSlot = await findSlot("Pierre Polidor", 15);
            const realtySlot = await findSlot("DPS Realty", 30);

            const taxPayload = {
                first_name: "BOOKING TEST",
                last_name: runId,
                phone: "9735550199",
                email: "booking-test@dpstaxpro.com",
                service: "Tax Consultation",
                tax_preparer: "Pierre Polidor",
                appointment_date: taxSlot.date,
                appointment_time: taxSlot.time,
                duration_minutes: 15,
                visit_format: "in_person",
                message: `Real integration test ${runId}; safe to delete.`,
            };
            const realtyPayload = {
                first_name: "BOOKING TEST",
                last_name: runId,
                phone: "9735550198",
                email: "booking-test@dpstaxpro.com",
                service: "Buying a Home",
                tax_preparer: "DPS Realty",
                appointment_date: realtySlot.date,
                appointment_time: realtySlot.time,
                duration_minutes: 30,
                visit_format: "virtual",
                message: `Real integration test ${runId}; safe to delete.`,
            };

            const createdTax = await request(dpsUrl, "/api/appointments", {
                method: "POST",
                body: taxPayload,
            });
            assert.equal(createdTax.status, 201, JSON.stringify(createdTax.data));
            taxId = createdTax.data.id;
            assert.ok(taxId);

            const createdRealty = await request(dpsUrl, "/api/realty-appointments", {
                method: "POST",
                body: realtyPayload,
            });
            assert.equal(createdRealty.status, 201, JSON.stringify(createdRealty.data));
            realtyId = createdRealty.data.id;
            assert.ok(realtyId);
            console.log("✅ Real tax and realty bookings created in MongoDB");

            const taxDocument = await db.collection("appointments").findOne({
                _id: new ObjectId(taxId),
            });
            const realtyDocument = await db.collection("realty_appointments").findOne({
                _id: new ObjectId(realtyId),
            });
            assert.equal(taxDocument.last_name, runId);
            assert.equal(realtyDocument.last_name, runId);
            assert.equal(realtyDocument.tax_preparer, "DPS Realty");

            const duplicateRealty = await request(dpsUrl, "/api/realty-appointments", {
                method: "POST",
                body: realtyPayload,
            });
            assert.equal(duplicateRealty.status, 409);
            console.log("✅ Duplicate realty booking rejected by the real API");

            const crmTaxList = await request(crmUrl, "/api/staff/appointments", {
                crmAuth: true,
            });
            const crmRealtyList = await request(
                crmUrl,
                "/api/staff/realty-appointments",
                { crmAuth: true }
            );
            assert.equal(crmTaxList.status, 200, JSON.stringify(crmTaxList.data));
            assert.equal(crmRealtyList.status, 200, JSON.stringify(crmRealtyList.data));
            assert.ok(crmTaxList.data.some((item) => item.id === taxId));
            assert.ok(crmRealtyList.data.some((item) => item.id === realtyId));
            console.log("✅ Both bookings are visible through the real CRM connection");

            const imported = await request(crmUrl, "/api/contacts/from-appointment", {
                method: "POST",
                crmAuth: true,
                body: { appointmentId: realtyId, appointmentType: "realty" },
            });
            assert.ok([200, 201].includes(imported.status), JSON.stringify(imported.data));
            contactId = String(imported.data.contact?._id || "");
            assert.ok(contactId);
            const deletedContact = await request(crmUrl, `/api/contacts/${contactId}`, {
                method: "DELETE",
                crmAuth: true,
            });
            assert.equal(deletedContact.status, 200, JSON.stringify(deletedContact.data));
            contactId = "";
            console.log("✅ Realty appointment imports to a real CRM contact");

            const nextTaxAvailability = await request(
                dpsUrl,
                `/api/appointments/availability?${new URLSearchParams({
                    date: taxSlot.date,
                    preparer: "Pierre Polidor",
                    duration_minutes: "15",
                })}`
            );
            const blockTime = nextTaxAvailability.data.availableTimes[0];
            const blocked = await request(crmUrl, "/api/staff/appointments/block", {
                method: "POST",
                crmAuth: true,
                body: {
                    tax_preparer: "Pierre Polidor",
                    appointment_date: taxSlot.date,
                    appointment_time: blockTime,
                    duration_minutes: 15,
                    reason: runId,
                },
            });
            assert.equal(blocked.status, 201, JSON.stringify(blocked.data));
            blockId = blocked.data.id;

            const bookingOverBlock = await request(dpsUrl, "/api/appointments", {
                method: "POST",
                body: { ...taxPayload, appointment_time: blockTime },
            });
            assert.equal(bookingOverBlock.status, 409);
            console.log("✅ Staff-blocked time cannot be booked through the public API");

            const manageToken = crypto.randomBytes(32).toString("hex");
            const manageHash = crypto
                .createHash("sha256")
                .update(manageToken)
                .digest("hex");
            await db.collection("appointments").updateOne(
                { _id: new ObjectId(taxId) },
                {
                    $set: {
                        manage_token_hash: manageHash,
                        manage_token_expires_at: new Date(
                            Date.now() + 60 * 60 * 1000
                        ).toISOString(),
                    },
                }
            );

            const managed = await request(
                dpsUrl,
                `/api/appointments/manage?token=${manageToken}`
            );
            assert.equal(managed.status, 200, JSON.stringify(managed.data));

            const rescheduled = await request(
                dpsUrl,
                "/api/appointments/manage/reschedule",
                {
                    method: "PATCH",
                    body: {
                        token: manageToken,
                        service: taxPayload.service,
                        tax_preparer: taxPayload.tax_preparer,
                        appointment_date: taxPayload.appointment_date,
                        appointment_time: taxPayload.appointment_time,
                        duration_minutes: 15,
                        visit_format: "in_person",
                    },
                }
            );
            assert.equal(rescheduled.status, 200, JSON.stringify(rescheduled.data));

            const cancelledTax = await request(
                dpsUrl,
                "/api/appointments/manage/cancel",
                { method: "PATCH", body: { token: manageToken } }
            );
            assert.equal(cancelledTax.status, 200, JSON.stringify(cancelledTax.data));
            console.log("✅ Real manage-link lookup, same-slot reschedule, and cancellation work");

            const updatedRealty = await request(
                crmUrl,
                `/api/staff/realty-appointments/${realtyId}`,
                {
                    method: "PATCH",
                    crmAuth: true,
                    body: {
                        ...realtyPayload,
                        message: `Updated through real CRM proxy ${runId}`,
                        status: "pending",
                    },
                }
            );
            assert.equal(updatedRealty.status, 200, JSON.stringify(updatedRealty.data));
            assert.equal(
                updatedRealty.data.appointment.message,
                `Updated through real CRM proxy ${runId}`
            );

            const confirmedRealty = await request(
                crmUrl,
                `/api/staff/realty-appointments/${realtyId}/confirm`,
                { method: "PATCH", crmAuth: true, body: {} }
            );
            assert.equal(confirmedRealty.status, 200, JSON.stringify(confirmedRealty.data));

            const cancelledRealty = await request(
                crmUrl,
                `/api/staff/realty-appointments/${realtyId}/cancel`,
                { method: "PATCH", crmAuth: true }
            );
            assert.equal(cancelledRealty.status, 200, JSON.stringify(cancelledRealty.data));
            console.log("✅ Real CRM realty edit, confirm, and cancel all work");

            const deletedTax = await request(dpsUrl, `/api/appointments/${taxId}`, {
                method: "DELETE",
                dpsStaffAuth: true,
            });
            assert.equal(deletedTax.status, 200, JSON.stringify(deletedTax.data));
            taxId = "";

            const deletedRealty = await request(
                crmUrl,
                `/api/staff/realty-appointments/${realtyId}`,
                { method: "DELETE", crmAuth: true }
            );
            assert.equal(deletedRealty.status, 200, JSON.stringify(deletedRealty.data));
            realtyId = "";

            const deletedBlock = await request(dpsUrl, `/api/appointments/${blockId}`, {
                method: "DELETE",
                dpsStaffAuth: true,
            });
            assert.equal(deletedBlock.status, 200, JSON.stringify(deletedBlock.data));
            blockId = "";

            assert.equal(
                await db.collection("appointments").countDocuments({ last_name: runId }),
                0
            );
            assert.equal(
                await db.collection("realty_appointments").countDocuments({ last_name: runId }),
                0
            );
            console.log("✅ All test bookings and test CRM contacts were removed");
        } finally {
            // Safety cleanup is scoped to this run's unique label only.
            if (db && runId) {
                await db.collection("appointments").deleteMany({ last_name: runId });
                await db.collection("realty_appointments").deleteMany({ last_name: runId });
            }
            if (Contact && contactId) {
                await Contact.deleteOne({ _id: contactId });
            }

            await closeServer(crmServer);
            await closeServer(dpsServer);
            if (mongoose) await mongoose.disconnect();
            if (mongoClient) await mongoClient.close();
            dns.lookup = originalLookup;
        }
    }
);
