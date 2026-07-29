const metrics = require("../metrics/metricsStore");

const metricsMiddleware = (req, res, next) => {
    const start = Date.now();

    metrics.totalRequests++;

    metrics.routes[req.path] =
        (metrics.routes[req.path] || 0) + 1;

    res.on("finish", () => {
        const duration = Date.now() - start;

        metrics.totalResponseTime += duration;

        console.log(
            `[Metrics] ${req.method} ${req.path} - ${duration}ms`
        );
    });

    next();
};

module.exports = metricsMiddleware;