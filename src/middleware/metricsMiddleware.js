const metrics = require("../metrics/metricsStore");

const metricsMiddleware = (req, res, next) => {
    const start = Date.now();

    // Capture the route once
    const route = req.path;

    metrics.totalRequests++;

    if (!metrics.routes[route]) {
        metrics.routes[route] = {
            count: 0,
            totalTime: 0,
        };
    }

    metrics.routes[route].count++;

    res.on("finish", () => {
        const duration = Date.now() - start;

        metrics.totalResponseTime += duration;

        metrics.routes[route].totalTime += duration;

        metrics.statusCodes[res.statusCode] =
            (metrics.statusCodes[res.statusCode] || 0) + 1;

        if (duration > 500) {
            metrics.slowRequests.push({
                method: req.method,
                path: route,
                duration,
                timestamp: new Date().toISOString(),
            });
        }


        console.log(
            `[Metrics] ${req.method} ${route} - ${duration}ms`
        );
    });

    next();
};

module.exports = metricsMiddleware;