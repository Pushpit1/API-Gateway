const { describe, it } = require("node:test");
const assert = require("node:assert");
const registry = require("../../src/registry/serviceRegistry");

describe("ServiceRegistry Unit Tests", () => {
    it("should register service and return instances", () => {
        const instances = registry.register("payment-svc", "http://10.0.0.1:8080");
        assert.ok(instances.includes("http://10.0.0.1:8080"));
    });

    it("should reject invalid URLs to prevent SSRF vulnerabilities", () => {
        assert.throws(() => {
            registry.register("invalid-svc", "not-a-valid-url");
        }, /Invalid service URL/);

        assert.throws(() => {
            registry.register("invalid-svc", "ftp://example.com");
        }, /Invalid service URL/);

        // SSRF: Cloud metadata endpoints must be blocked
        assert.throws(() => {
            registry.register("ssrf-svc", "http://169.254.169.254/latest/meta-data");
        }, /Invalid service URL/);

        assert.throws(() => {
            registry.register("ssrf-svc-2", "http://metadata.google.internal/computeMetadata/v1");
        }, /Invalid service URL/);
    });

    it("should not create duplicate instances when re-registering same URL", () => {
        registry.register("dupe-svc", "http://dupe:3000");
        registry.register("dupe-svc", "http://dupe:3000");
        registry.register("dupe-svc", "http://dupe:3000");

        const instances = registry.getInstances("dupe-svc");
        assert.strictEqual(instances.length, 1);
        assert.strictEqual(instances[0], "http://dupe:3000");
    });

    it("should update heartbeat successfully", () => {
        registry.register("hb-svc", "http://hb:3000");
        const ok = registry.heartbeat("hb-svc", "http://hb:3000");
        assert.strictEqual(ok, true);

        const fail = registry.heartbeat("hb-svc", "http://non-existent:3000");
        assert.strictEqual(fail, false);
    });

    it("should deregister an instance cleanly", () => {
        registry.register("rem-svc", "http://rem1:3000");
        registry.register("rem-svc", "http://rem2:3000");

        registry.deregister("rem-svc", "http://rem1:3000");
        const remaining = registry.getInstances("rem-svc");

        assert.strictEqual(remaining.length, 1);
        assert.strictEqual(remaining[0], "http://rem2:3000");
    });

    it("should clean up dead instances when heartbeat times out", async () => {
        registry.register("stale-svc", "http://stale:3000");
        const detailed = registry.getAllServices()["stale-svc"];
        assert.ok(detailed && detailed.length === 1);

        // Manually trigger cleanup with 0ms timeout (everything older than 0ms is stale)
        await new Promise((r) => setTimeout(r, 10));
        registry.cleanup(5);

        const after = registry.getInstances("stale-svc");
        assert.strictEqual(after.length, 0);
    });

    it("should provide clean summary for dashboard integration", () => {
        registry.register("summary-svc", "http://summary:8080");
        const summary = registry.getSummary();

        assert.ok(Array.isArray(summary));
        const item = summary.find((s) => s.name === "summary-svc");
        assert.ok(item);
        assert.strictEqual(item.status, "HEALTHY");
        assert.strictEqual(item.totalInstances, 1);
    });
});
