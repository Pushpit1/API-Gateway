module.exports = {
    "/health": {
        get: {
            tags: ["Monitoring"],
            summary: "Health Check",
            description: "Returns gateway health status.",

            responses: {
                200: {
                    description: "Gateway is healthy",

                    content: {
                        "application/json": {
                            example: {
                                status: "UP",
                                service: "API Gateway",
                                timestamp: "2026-08-02T10:15:00.000Z",
                            },
                        },
                    },
                },
            },
        },
    },

    "/metrics": {
        get: {
            tags: ["Monitoring"],
            summary: "Gateway Metrics",
            description: "Returns application metrics.",

            responses: {
                200: {
                    description: "Metrics retrieved successfully",
                },
            },
        },
    },

    "/metrics/prometheus": {
        get: {
            tags: ["Monitoring"],
            summary: "Prometheus Metrics",
            description:
                "Returns Prometheus formatted metrics.",

            responses: {
                200: {
                    description: "Prometheus metrics",
                },
            },
        },
    },
};