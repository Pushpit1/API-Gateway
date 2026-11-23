process.env.NODE_ENV = "test";
process.env.DISABLE_REDIS = "true";
process.env.DISABLE_RABBITMQ = "true";

const { describe, it, before, after } = require("node:test");
const assert = require("node:assert");
const http = require("http");
const app = require("../../src/app");

describe("API Gateway Integration Tests", () => {
    let server;
    let baseUrl;

    before(async () => {
        await new Promise((resolve) => {
            server = http.createServer(app);
            server.listen(0, "127.0.0.1", () => {
                const port = server.address().port;
                baseUrl = `http://127.0.0.1:${port}`;
                resolve();
            });
        });
    });

    after(async () => {
        await new Promise((resolve) => {
            server.close(resolve);
        });
    });

    it("GET / should return gateway information", async () => {
        const res = await fetch(`${baseUrl}/`);
        assert.strictEqual(res.status, 200);
        const data = await res.json();
        assert.strictEqual(data.status, "RUNNING");
        assert.strictEqual(data.service, "Production API Gateway");
    });

    it("GET /api/v1/health should return UP status and X-Request-Id header", async () => {
        const res = await fetch(`${baseUrl}/api/v1/health`);
        assert.strictEqual(res.status, 200);
        assert.ok(res.headers.get("x-request-id"));
        const data = await res.json();
        assert.strictEqual(data.status, "UP");
        assert.ok(data.uptime);
    });

    it("GET /api/v1/metrics should return real calculated metrics", async () => {
        const res = await fetch(`${baseUrl}/api/v1/metrics`);
        assert.strictEqual(res.status, 200);
        const data = await res.json();
        assert.ok(typeof data.totalRequests === "number");
        assert.ok(data.totalRequests > 0);
        assert.ok(typeof data.averageResponseTime === "number");
    });

    it("GET /api/registry should return service topology summary", async () => {
        const res = await fetch(`${baseUrl}/api/registry`);
        assert.strictEqual(res.status, 200);
        const data = await res.json();
        assert.strictEqual(data.success, true);
        assert.ok(Array.isArray(data.summary));
    });

    it("POST /api/registry/register should register and validate URL", async () => {
        const res = await fetch(`${baseUrl}/api/registry/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                service: "integration-svc",
                url: "http://10.10.10.1:8080",
            }),
        });
        assert.strictEqual(res.status, 200);
        const data = await res.json();
        assert.strictEqual(data.success, true);
    });

    it("GET /api/v1/internal without API key should return 401 Unauthorized", async () => {
        const res = await fetch(`${baseUrl}/api/v1/internal`);
        assert.strictEqual(res.status, 401);
        const data = await res.json();
        assert.strictEqual(data.success, false);
        assert.strictEqual(data.message, "API key missing");
    });

    it("GET /api/v1/internal with valid x-api-key should return 200 Success", async () => {
        const res = await fetch(`${baseUrl}/api/v1/internal`, {
            headers: { "x-api-key": "abc123" },
        });
        assert.strictEqual(res.status, 200);
        const data = await res.json();
        assert.strictEqual(data.success, true);
        assert.strictEqual(data.client, "Internal Dashboard");
    });

    it("GET /api/v1/users without JWT should return 401 Access token required", async () => {
        const res = await fetch(`${baseUrl}/api/v1/users`);
        assert.strictEqual(res.status, 401);
        const data = await res.json();
        assert.strictEqual(data.success, false);
        assert.strictEqual(data.message, "Access token required");
    });

    it("GET /api/v1/admin/overview should provide comprehensive stats for dashboard", async () => {
        const res = await fetch(`${baseUrl}/api/v1/admin/overview`);
        assert.strictEqual(res.status, 200);
        const json = await res.json();
        assert.strictEqual(json.success, true);
        assert.ok(json.data.status);
        assert.ok(typeof json.data.totalRequests === "number");
        assert.ok(Array.isArray(json.data.services));
        assert.ok(json.data.circuitBreakers);
    });

    it("GET /api/v1/admin/routes should return catalog with runtime request metrics", async () => {
        const res = await fetch(`${baseUrl}/api/v1/admin/routes`);
        assert.strictEqual(res.status, 200);
        const json = await res.json();
        assert.strictEqual(json.success, true);
        assert.ok(Array.isArray(json.data));
        assert.ok(json.data.length >= 10);
        const healthRoute = json.data.find((r) => r.path === "/api/v1/health");
        assert.ok(healthRoute);
    });

    it("POST /api/v1/admin/playground should execute internal gateway request", async () => {
        const res = await fetch(`${baseUrl}/api/v1/admin/playground`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                method: "GET",
                path: "/api/v1/health",
            }),
        });
        assert.strictEqual(res.status, 200);
        const json = await res.json();
        assert.strictEqual(json.success, true);
        assert.strictEqual(json.status, 200);
        assert.ok(json.duration >= 0);
        assert.strictEqual(json.body.status, "UP");
    });

    it("GET /api/v1/admin/keys should return masked keys", async () => {
        const res = await fetch(`${baseUrl}/api/v1/admin/keys`);
        assert.strictEqual(res.status, 200);
        const json = await res.json();
        assert.strictEqual(json.success, true);
        assert.ok(Array.isArray(json.data));
        for (const k of json.data) {
            assert.ok(k.key.includes("...") || k.key.includes("***"));
        }
    });

    it("POST /api/v1/admin/keys and PATCH toggle should manage credentials cleanly", async () => {
        // Create
        const createRes = await fetch(`${baseUrl}/api/v1/admin/keys`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: "Automated Integration Tester" }),
        });
        assert.strictEqual(createRes.status, 201);
        const created = await createRes.json();
        assert.strictEqual(created.success, true);
        assert.ok(created.data.key.startsWith("gw_"));

        // Toggle
        const toggleRes = await fetch(`${baseUrl}/api/v1/admin/keys/${created.data.key}/toggle`, {
            method: "PATCH",
        });
        assert.strictEqual(toggleRes.status, 200);
        const toggled = await toggleRes.json();
        assert.strictEqual(toggled.success, true);
        assert.strictEqual(toggled.data.active, false);
    });

    it("GET /api/v1/admin/services and reset-breaker should report and control circuit breakers", async () => {
        const svcRes = await fetch(`${baseUrl}/api/v1/admin/services`);
        assert.strictEqual(svcRes.status, 200);
        const svcData = await svcRes.json();
        assert.strictEqual(svcData.success, true);
        assert.ok(Array.isArray(svcData.data));

        const resetRes = await fetch(`${baseUrl}/api/v1/admin/services/users/reset-breaker`, {
            method: "POST",
        });
        assert.strictEqual(resetRes.status, 200);
        const resetData = await resetRes.json();
        assert.strictEqual(resetData.success, true);
        assert.strictEqual(resetData.breaker.state, "CLOSED");
    });

    it("Non-existent route should return 404 Route Not Found", async () => {
        const res = await fetch(`${baseUrl}/api/v1/does-not-exist`);
        assert.strictEqual(res.status, 404);
        const json = await res.json();
        assert.strictEqual(json.success, false);
        assert.strictEqual(json.message, "Route Not Found");
    });
});
