import test from "node:test";
import assert from "node:assert/strict";

import {
    chatWithClient,
    getDpsFallbackReply,
    getDpsInfoReply,
} from "../controllers/aiController.js";

test("office hours match the published tax-season and off-season schedule", () => {
    const reply = getDpsInfoReply("What are your hours?");
    assert.match(reply, /Saturday: 10:00 AM–7:00 PM/);
    assert.match(reply, /Monday–Friday: 10:00 AM–6:00 PM/);
    assert.match(reply, /Sunday slots are not booked online/);
});

test("missing-email help handles ordinary misspellings and gives a resend path", () => {
    const reply = getDpsInfoReply("I booked and didnt recive an email");
    assert.match(reply, /spam\/junk/);
    assert.match(reply, /7 days/);
    assert.match(reply, /\(973\) 327-2340/);
});

test("booking, realty, documents, and pricing link to real DPS pages", () => {
    assert.match(getDpsInfoReply("Book an appointment"), /\[Open the booking page\]\(\/booking\)/);
    assert.match(getDpsInfoReply("Real estate services"), /RC Realty Group/);
    assert.match(getDpsInfoReply("Real estate services"), /\(\/real-estate-booking\)/);
    assert.match(getDpsInfoReply("Upload tax documents"), /\(\/client-portal\)/);
    assert.match(getDpsInfoReply("How much does it cost?"), /\(\/pricing\)/);
});

function response() {
    return {
        statusCode: 200,
        body: null,
        status(code) {
            this.statusCode = code;
            return this;
        },
        json(payload) {
            this.body = payload;
            return this;
        },
    };
}

test("the chat endpoint returns instant business guidance", async () => {
    const res = response();
    await chatWithClient({ body: { message: "When are you open?" } }, res);
    assert.equal(res.statusCode, 200);
    assert.match(res.body.reply, /Office hours/);
});

test("the chat endpoint remains useful when Groq is not configured", async () => {
    const previous = process.env.GROQ_API_KEY;
    delete process.env.GROQ_API_KEY;
    try {
        const res = response();
        await chatWithClient(
            { body: { message: "Can you explain a complicated tax situation?" } },
            res
        );
        assert.equal(res.statusCode, 200);
        assert.match(res.body.reply, /having trouble reaching the AI service/);
        assert.match(res.body.reply, /\(973\) 327-2340/);
    } finally {
        if (previous) process.env.GROQ_API_KEY = previous;
    }
});

test("the chat endpoint validates empty and oversized questions", async () => {
    const empty = response();
    await chatWithClient({ body: { message: "   " } }, empty);
    assert.equal(empty.statusCode, 400);

    const long = response();
    await chatWithClient({ body: { message: "x".repeat(1001) } }, long);
    assert.equal(long.statusCode, 400);
});

test("the fallback always provides a real next step", () => {
    const reply = getDpsFallbackReply("unrelated question");
    assert.match(reply, /\(973\) 327-2340/);
    assert.match(reply, /\[contact the office\]\(\/contact\)/);
});
