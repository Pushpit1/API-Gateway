const metrics = require("../metrics/metricsStore");

const getMetrics = () => {

    const averageResponseTime =
        metrics.totalRequests === 0
            ? 0
            : Number(
                (
                    metrics.totalResponseTime /
                    metrics.totalRequests
                ).toFixed(2)
            );

    const routes = {};

    for (const route in metrics.routes) {

        const data = metrics.routes[route];

        routes[route] = {

            count: data.count,

            totalTime: data.totalTime,

            averageTime:
                data.count === 0
                    ? 0
                    : Number(
                        (
                            data.totalTime /
                            data.count
                        ).toFixed(2)
                    ),
        };
    }

    return {

        totalRequests: metrics.totalRequests,

        totalResponseTime: metrics.totalResponseTime,

        averageResponseTime,

        statusCodes: metrics.statusCodes,

        routes,

        slowRequests: metrics.slowRequests,
    };
};

module.exports = {
    getMetrics,
};