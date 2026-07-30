const client = require("prom-client");

// Collect Node.js default metrics
client.collectDefaultMetrics();

// Custom Counter
const httpRequests = new client.Counter({
    name: "product_service_requests_total",
    help: "Total HTTP Requests",
});

// Middleware
const metricsMiddleware = (req, res, next) => {
    httpRequests.inc();
    next();
};

// Endpoint
const metricsEndpoint = async (req, res) => {
    res.set("Content-Type", client.register.contentType);
    res.end(await client.register.metrics());
};

module.exports = {
    metricsMiddleware,
    metricsEndpoint,
};