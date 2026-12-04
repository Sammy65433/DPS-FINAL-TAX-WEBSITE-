import { ObjectId } from "mongodb";
import { getDatabase } from "../config/mongo.js";
import { unwrapMongoResult } from "../utils/mongoResult.js";

function toId(value) {
    const id = String(value ?? "");
    return /^[0-9a-f]{24}$/i.test(id) ? new ObjectId(id) : id;
}

function toAppointment(doc) {
    if (!doc) return null;

    const { _id, ...rest } = doc;
    return { ...rest, id: String(_id) };
}

function toAppointments(docs) {
    return (docs ?? []).map(toAppointment);
}

async function getRealtyAppointmentCollection() {
    const db = await getDatabase();
    return db.collection("realty_appointments");
}

export async function getRealtyAppointmentsService() {
    const collection = await getRealtyAppointmentCollection();
    const docs = await collection.find({}).sort({ created_at: -1 }).toArray();

    // Match the tax appointment API shape. CRM actions rely on `id`; returning
    // raw `_id` documents made realty rows impossible to edit or cancel.
    return { data: toAppointments(docs), error: null };
}

export async function getRealtyAvailabilityService(date) {
    const collection = await getRealtyAppointmentCollection();
    const docs = await collection
        .find({
            appointment_date: date,
            status: { $in: ["pending", "booked", "confirmed", "blocked"] },
        })
        .toArray();

    return { data: docs, error: null };
}

export async function createRealtyAppointmentService(payload, { status = "pending" } = {}) {
    const collection = await getRealtyAppointmentCollection();
    const result = await collection.insertOne({
        ...payload,
        status,
        created_at: new Date().toISOString(),
    });

    const created = await collection.findOne({ _id: result.insertedId });

    return { data: created ? [toAppointment(created)] : [], error: null };
}

export async function confirmRealtyAppointmentService(id) {
    const collection = await getRealtyAppointmentCollection();
    let updated = await collection.findOneAndUpdate(
        { _id: toId(id) },
        { $set: { status: "confirmed" } },
        { returnDocument: "after" }
    );

    if (!unwrapMongoResult(updated)) {
        updated = await collection.findOneAndUpdate(
            { _id: id },
            { $set: { status: "confirmed" } },
            { returnDocument: "after" }
        );
    }

    return {
        data: unwrapMongoResult(updated) ? [toAppointment(unwrapMongoResult(updated))] : [],
        error: null,
    };
}

export async function cancelRealtyAppointmentService(id) {
    const collection = await getRealtyAppointmentCollection();
    let updated = await collection.findOneAndUpdate(
        { _id: toId(id) },
        { $set: { status: "cancelled" } },
        { returnDocument: "after" }
    );

    if (!unwrapMongoResult(updated)) {
        updated = await collection.findOneAndUpdate(
            { _id: id },
            { $set: { status: "cancelled" } },
            { returnDocument: "after" }
        );
    }

    return {
        data: unwrapMongoResult(updated) ? [toAppointment(unwrapMongoResult(updated))] : [],
        error: null,
    };
}

export async function archiveRealtyAppointmentService(id) {
    const collection = await getRealtyAppointmentCollection();
    const updated = await collection.findOneAndUpdate(
        { _id: toId(id) },
        { $set: { status: "archived" } },
        { returnDocument: "after" }
    );

    return {
        data: unwrapMongoResult(updated) ? [toAppointment(unwrapMongoResult(updated))] : [],
        error: null,
    };
}

export async function getRealtyAppointmentByIdService(id) {
    const collection = await getRealtyAppointmentCollection();
    let doc = await collection.findOne({ _id: toId(id) });

    if (!doc) {
        doc = await collection.findOne({ _id: id });
    }

    return { data: toAppointment(doc), error: null };
}

export async function updateRealtyAppointmentService(id, payload) {
    const collection = await getRealtyAppointmentCollection();
    const updated = await collection.findOneAndUpdate(
        { _id: toId(id) },
        { $set: payload },
        { returnDocument: "after" }
    );

    return {
        data: unwrapMongoResult(updated) ? [toAppointment(unwrapMongoResult(updated))] : [],
        error: null,
    };
}

export async function deleteRealtyAppointmentService(id) {
    const collection = await getRealtyAppointmentCollection();
    const deleted = await collection.findOneAndDelete({
        _id: toId(id),
    });

    return {
        data: unwrapMongoResult(deleted) ? [toAppointment(unwrapMongoResult(deleted))] : [],
        error: null,
    };
}
