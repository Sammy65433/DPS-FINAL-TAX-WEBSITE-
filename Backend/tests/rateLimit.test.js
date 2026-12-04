import test from "node:test";
import assert from "node:assert/strict";

import { createRateLimiter } from "../middleware/rateLimit.js";

function attempt(limiter, ip = "203.0.113.10") {
    const req = { ip, method: "POST", baseUrl: "/api/customer", path: "/login" };
    const res = {
        statusCode: 200,
        body: null,
        headers: {},
        set(name, value) {
            this.headers[name] = value;
        },
        status(code) {
            this.statusCode = code;
            return this;
        },
        json(payload) {
            this.body = payload;
            return this;
        },
    };

    let allowed = false;
    limiter(req, res, () => {
        allowed = true;
    });

    return { allowed, res };
}

test("login limiter allows normal sign-ins and blocks brute-force bursts", () => {
    const limiter = createRateLimiter({ windowMs: 60000, max: 3, message: "Slow down." });

    assert.equal(attempt(limiter).allowed, true);
    assert.equal(attempt(limiter).allowed, true);
    assert.equal(attempt(limiter).allowed, true);

    const blocked = attempt(limiter);
    assert.equal(blocked.allowed, false);
    assert.equal(blocked.res.statusCode, 429);
    assert.equal(blocked.res.body.message, "Slow down.");
    assert.ok(Number(blocked.res.headers["Retry-After"]) >= 1);
});

test("the limiter tracks each client IP separately", () => {
    const limiter = createRateLimiter({ windowMs: 60000, max: 1 });

    assert.equal(attempt(limiter, "198.51.100.1").allowed, true);
    assert.equal(attempt(limiter, "198.51.100.1").allowed, false);
    assert.equal(attempt(limiter, "198.51.100.2").allowed, true);
});
