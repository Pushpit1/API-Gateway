const { describe, it, beforeEach } = require("node:test");
const assert = require("node:assert");
const LoadBalancer = require("../../src/utils/loadBalancer");
const registry = require("../../src/registry/serviceRegistry");

describe("LoadBalancer Unit Tests", () => {
    beforeEach(() => {
        // Clean up registry before each test
        const instances = registry.getInstances("lb-test");
        instances.forEach((url) => registry.deregister("lb-test", url));
    });

    it("should round-robin across fallback targets when registry is empty", () => {
        const fallbacks = ["http://server1:4001", "http://server2:4001", "http://server3:4001"];
        const lb = new LoadBalancer("lb-test", fallbacks);

        assert.strictEqual(lb.next(), "http://server1:4001");
        assert.strictEqual(lb.next(), "http://server2:4001");
        assert.strictEqual(lb.next(), "http://server3:4001");
        assert.strictEqual(lb.next(), "http://server1:4001"); // wraps around
    });

    it("should prioritize dynamic registry targets over fallback targets", () => {
        const fallbacks = ["http://fallback:4001"];
        const lb = new LoadBalancer("lb-test", fallbacks);

        registry.register("lb-test", "http://dynamic1:4001");
        registry.register("lb-test", "http://dynamic2:4001");

        assert.strictEqual(lb.next(), "http://dynamic1:4001");
        assert.strictEqual(lb.next(), "http://dynamic2:4001");
        assert.strictEqual(lb.next(), "http://dynamic1:4001");
    });

    it("should return null if no targets are available", () => {
        const lb = new LoadBalancer("empty-service", []);
        assert.strictEqual(lb.next(), null);
    });

    it("should filter out undefined or empty fallback targets", () => {
        const lb = new LoadBalancer("test-filter", ["http://valid:4001", undefined, ""]);
        assert.strictEqual(lb.getTargets().length, 1);
        assert.strictEqual(lb.next(), "http://valid:4001");
    });
});
