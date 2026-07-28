const metrics = {
    totalRequests: 0,
    totalResponseTime: 0,
    routes: {},
};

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

module.exports = {
    metrics,
    metricsMiddleware,
};