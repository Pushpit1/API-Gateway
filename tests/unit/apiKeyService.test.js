const { describe, it } = require("node:test");
const assert = require("node:assert");
const apiKeyService = require("../../src/services/apiKeyService");

describe("ApiKeyService Unit Tests", () => {
    it("should validate active default API keys", () => {
        const client = apiKeyService.validate("abc123");
        assert.ok(client);
        assert.strictEqual(client.name, "Internal Dashboard");
        assert.strictEqual(client.active, true);
    });

    it("should reject revoked or inactive API keys", () => {
        const client = apiKeyService.validate("internal789"); // inactive in default config
        assert.strictEqual(client, null);
    });

    it("should reject non-existent API keys", () => {
        const client = apiKeyService.validate("non-existent-key-999");
        assert.strictEqual(client, null);
    });

    it("should create new API key with gw_ prefix", () => {
        const created = apiKeyService.create("Test Client Application");
        assert.ok(created);
        assert.ok(created.key.startsWith("gw_"));
        assert.strictEqual(created.active, true);
        assert.strictEqual(created.name, "Test Client Application");

        // Validate the newly created key works
        const validated = apiKeyService.validate(created.key);
        assert.ok(validated);
        assert.strictEqual(validated.name, "Test Client Application");
    });

    it("should return masked keys in getAll(true) to protect credentials", () => {
        const keys = apiKeyService.getAll(true);
        assert.ok(Array.isArray(keys));
        assert.ok(keys.length > 0);

        for (const k of keys) {
            // Masked keys must contain '...' or '***'
            assert.ok(k.key.includes("...") || k.key.includes("***"));
            assert.ok(typeof k.active === "boolean");
            assert.ok(k.name);
        }
    });

    it("should toggle active and revoked states cleanly", () => {
        const created = apiKeyService.create("Toggle Test Client");
        assert.strictEqual(created.active, true);

        // Toggle to inactive
        const toggled = apiKeyService.toggle(created.key);
        assert.strictEqual(toggled.active, false);

        // Should no longer validate
        assert.strictEqual(apiKeyService.validate(created.key), null);

        // Toggle back to active
        const reactivated = apiKeyService.toggle(created.key);
        assert.strictEqual(reactivated.active, true);
        assert.ok(apiKeyService.validate(created.key));
    });
});
