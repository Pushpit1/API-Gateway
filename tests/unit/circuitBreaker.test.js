const { describe, it, beforeEach } = require("node:test");
const assert = require("node:assert");
const CircuitBreaker = require("../../src/utils/circuitBreaker");

describe("CircuitBreaker Unit Tests", () => {
    let breaker;

    beforeEach(() => {
        breaker = new CircuitBreaker("test-service", 3, 500); // 3 failures, 500ms recovery
    });

    it("should start in CLOSED state and allow requests", () => {
        assert.strictEqual(breaker.state, "CLOSED");
        assert.strictEqual(breaker.canRequest(), true);
    });

    it("should transition to OPEN after reaching failure threshold", () => {
        breaker.failure();
        assert.strictEqual(breaker.state, "CLOSED");
        assert.strictEqual(breaker.failures, 1);

        breaker.failure();
        assert.strictEqual(breaker.state, "CLOSED");

        breaker.failure();
        assert.strictEqual(breaker.state, "OPEN");
        assert.strictEqual(breaker.canRequest(), false);
    });

    it("should transition to HALF_OPEN after recovery timeout passes", async () => {
        breaker.failure();
        breaker.failure();
        breaker.failure();
        assert.strictEqual(breaker.state, "OPEN");

        // Wait for recovery timeout (500ms)
        await new Promise((resolve) => setTimeout(resolve, 550));

        assert.strictEqual(breaker.canRequest(), true);
        assert.strictEqual(breaker.state, "HALF_OPEN");
    });

    it("should reset to CLOSED on success", () => {
        breaker.failure();
        breaker.failure();
        assert.strictEqual(breaker.failures, 2);

        breaker.success();
        assert.strictEqual(breaker.failures, 0);
        assert.strictEqual(breaker.state, "CLOSED");
    });

    it("should allow manual reset via reset()", () => {
        breaker.failure();
        breaker.failure();
        breaker.failure();
        assert.strictEqual(breaker.state, "OPEN");

        breaker.reset();
        assert.strictEqual(breaker.state, "CLOSED");
        assert.strictEqual(breaker.failures, 0);
        assert.strictEqual(breaker.canRequest(), true);
    });

    it("should return detailed status object", () => {
        const status = breaker.getStatus();
        assert.strictEqual(status.name, "test-service");
        assert.strictEqual(status.state, "CLOSED");
        assert.strictEqual(status.threshold, 3);
        assert.strictEqual(status.recoveryTimeoutMs, 500);
    });
});
