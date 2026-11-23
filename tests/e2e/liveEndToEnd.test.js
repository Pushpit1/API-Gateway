const { describe, it, before, after } = require('node:test');
const assert = require('node:assert');
const http = require('node:http');

const gatewayApp = require('../../src/app');

// Upstream mock/microservice app
const express = require('express');

describe('Full Gateway End-to-End Microservice Flow', () => {
  let gatewayServer;
  let productServiceServer;
  let gatewayPort;
  let productPort;
  let gatewayBase;

  before(async () => {
    // 1. Start Upstream Product Microservice
    const productApp = express();
    productApp.use(express.json());
    productApp.get('/products', (req, res) => {
      res.json({
        success: true,
        source: 'microservice-upstream',
        products: [{ id: 'p1', name: 'Cloud Router', price: 199.99 }],
        receivedHeaders: {
          requestId: req.headers['x-request-id'] || null
        }
      });
    });
    productApp.get('/products/error', (req, res) => {
      res.status(500).json({ error: 'Internal Upstream Failure' });
    });
    productApp.get('/health', (req, res) => {
      res.json({ status: 'UP', service: 'Product Microservice' });
    });

    await new Promise((resolve) => {
      productServiceServer = productApp.listen(0, '127.0.0.1', () => {
        productPort = productServiceServer.address().port;
        resolve();
      });
    });

    // Register this upstream microservice in Gateway Dynamic Registry
    const registry = require('../../src/registry/serviceRegistry');
    registry.register('products', `http://127.0.0.1:${productPort}`);

    // 2. Start API Gateway
    await new Promise((resolve) => {
      gatewayServer = gatewayApp.listen(0, '127.0.0.1', () => {
        gatewayPort = gatewayServer.address().port;
        gatewayBase = `http://127.0.0.1:${gatewayPort}`;
        resolve();
      });
    });
  });

  after(() => {
    if (gatewayServer) gatewayServer.close();
    if (productServiceServer) productServiceServer.close();
  });

  it('1. Gateway root should return service metadata and link to dashboard', async () => {
    const res = await fetch(`${gatewayBase}/`);
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.service, 'Production API Gateway');
    assert.strictEqual(data.status, 'RUNNING');
  });

  it('2. Health and Ready probes should return HTTP 200 and uptime', async () => {
    const healthRes = await fetch(`${gatewayBase}/health`);
    assert.strictEqual(healthRes.status, 200);
    const health = await healthRes.json();
    assert.strictEqual(health.status, 'UP');

    const readyRes = await fetch(`${gatewayBase}/ready`);
    assert.strictEqual(readyRes.status, 200);
  });

  it('3. Prometheus metrics endpoint /metrics should export scrapeable data', async () => {
    const res = await fetch(`${gatewayBase}/metrics`);
    assert.strictEqual(res.status, 200);
    const text = await res.text();
    assert.ok(text.includes('gateway_http_requests_total') || text.includes('process_cpu'));
  });

  it('4. Reverse Proxy should forward request to product microservice with X-Request-Id', async () => {
    // Generate valid JWT for testing
    const jwt = require('jsonwebtoken');
    const token = jwt.sign({ id: 1, email: 'test@example.com', role: 'user' }, process.env.JWT_SECRET || 'supersecretkey');

    const res = await fetch(`${gatewayBase}/api/v1/products`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    assert.strictEqual(res.status, 200);
    assert.ok(res.headers.get('x-request-id'));
    const data = await res.json();
    assert.strictEqual(data.source, 'microservice-upstream');
    assert.ok(data.receivedHeaders.requestId, 'X-Request-Id was propagated to upstream microservice');
  });

  it('5. API Key security should protect partner and internal routes', async () => {
    // Missing key -> 401
    const unauthRes = await fetch(`${gatewayBase}/api/v1/internal`);
    assert.strictEqual(unauthRes.status, 401);

    // Valid key -> 200
    const authRes = await fetch(`${gatewayBase}/api/v1/internal`, {
      headers: { 'x-api-key': 'abc123' }
    });
    assert.strictEqual(authRes.status, 200);
  });

  it('6. Circuit Breaker should trip to OPEN after failure threshold is breached', async () => {
    const jwt = require('jsonwebtoken');
    const token = jwt.sign({ id: 1, email: 'test@example.com', role: 'user' }, process.env.JWT_SECRET || 'supersecretkey');

    // Make 3 requests that return 500 from upstream
    for (let i = 0; i < 3; i++) {
      await fetch(`${gatewayBase}/api/v1/products/error`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
    }

    // Next request should fail fast with 503 (Circuit Open) without hitting upstream
    const fastFailRes = await fetch(`${gatewayBase}/api/v1/products`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    assert.strictEqual(fastFailRes.status, 503);
    const body = await fastFailRes.json();
    assert.strictEqual(body.code, 'CIRCUIT_OPEN');
  });

  it('7. Dashboard admin endpoints should report cluster status and reset breaker', async () => {
    // Reset breaker via admin API
    const resetRes = await fetch(`${gatewayBase}/api/v1/admin/services/products/reset-breaker`, {
      method: 'POST'
    });
    assert.strictEqual(resetRes.status, 200);
    const resetData = await resetRes.json();
    assert.strictEqual(resetData.breaker.state, 'CLOSED');

    // Check overview
    const overviewRes = await fetch(`${gatewayBase}/api/v1/admin/overview`);
    assert.strictEqual(overviewRes.status, 200);
    const overview = await overviewRes.json();
    assert.strictEqual(overview.success, true);
    assert.ok(overview.data.totalRequests > 0);
  });

  it('8. API Playground should execute live gateway requests cleanly', async () => {
    const playRes = await fetch(`${gatewayBase}/api/v1/admin/playground`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        method: 'GET',
        path: '/health',
        headers: {}
      })
    });
    assert.strictEqual(playRes.status, 200);
    const playData = await playRes.json();
    assert.strictEqual(playData.status, 200);
    assert.ok(playData.duration >= 0);
  });
});
