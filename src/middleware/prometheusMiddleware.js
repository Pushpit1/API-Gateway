const client = require("prom-client");

client.collectDefaultMetrics();

const httpRequests = new client.Counter({
    name: "http_requests_total",
    help: "Total HTTP Requests",
    labelNames: ["method", "route", "status"],
});

const requestDuration = new client.Histogram({
    name: "http_request_duration_ms",
    help: "Request duration in milliseconds",
    labelNames: ["method", "route"],
    buckets: [10, 50, 100, 200, 500, 1000],
});

const prometheusMiddleware = (req, res, next) => {

    const start = Date.now();

    res.on("finish", () => {

        const duration = Date.now() - start;

        httpRequests.inc({
            method: req.method,
            route: req.path,
            status: res.statusCode,
        });

        requestDuration.observe(
            {
                method: req.method,
                route: req.path,
            },
            duration
        );

    });

    next();
};

module.exports = {
    prometheusMiddleware,
    register: client.register,
};