import test from "node:test";
import assert from "node:assert/strict";

import {
    availableTimesFor,
    getTimeRange,
    meetsPublicBookingNotice,
    toMinutes,
} from "../utils/bookingRules.js";
import { unwrapMongoResult } from "../utils/mongoResult.js";

test("tax-season Saturday hours match the published schedule", () => {
    const slots = availableTimesFor("2026-03-07", 30, []);
    assert.equal(slots[0], "10:00 AM");
    assert.equal(slots.at(-1), "6:45 PM");
});

test("off-season slots and Sundays match office hours", () => {
    const slots = availableTimesFor("2026-06-03", 30, []);
    assert.equal(slots[0], "10:00 AM");
    assert.equal(slots.at(-1), "5:45 PM");
    assert.equal(getTimeRange("2026-12-06"), null); // Sunday
    assert.equal(getTimeRange("2026-02-30"), null); // impossible date
});

test("only an exact start-time match blocks a slot", () => {
    const existing = [{ appointment_time: "10:00 AM" }];
    const slots = availableTimesFor("2026-06-03", 30, existing);
    assert.equal(slots.includes("10:00 AM"), false);
    assert.equal(slots.includes("10:15 AM"), true);
    assert.equal(slots.includes("9:45 AM"), false); // before opening
});

test("Eastern notice handling works in both EST and EDT", () => {
    const nineAm = toMinutes("9:00 AM");
    assert.equal(
        meetsPublicBookingNotice(
            "2026-12-03",
            nineAm,
            Date.parse("2026-12-03T13:59:00.000Z")
        ),
        true
    );
    assert.equal(
        meetsPublicBookingNotice(
            "2026-12-03",
            nineAm,
            Date.parse("2026-12-03T14:01:00.000Z")
        ),
        false
    );
    assert.equal(
        meetsPublicBookingNotice(
            "2026-07-01",
            nineAm,
            Date.parse("2026-07-01T12:59:00.000Z")
        ),
        true
    );
});

test("MongoDB 7 documents and legacy ModifyResult values are both supported", () => {
    const document = { _id: "abc", status: "booked" };
    assert.equal(unwrapMongoResult(document), document);
    assert.equal(unwrapMongoResult({ value: document }), document);
    assert.equal(unwrapMongoResult({ value: null }), null);
    assert.equal(unwrapMongoResult(null), null);
    assert.equal(unwrapMongoResult(undefined), null);
});
