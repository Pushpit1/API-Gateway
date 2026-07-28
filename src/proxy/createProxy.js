const { createProxyMiddleware } = require("http-proxy-middleware");
const CircuitBreaker = require("../utils/circuitBreaker");
const retryRequest = require("../utils/retryRequest");
const config = require("../config");
const breakers = {};

const createProxy = (service) => {
    // Create one circuit breaker per service
    if (!breakers[service.route]) {
        breakers[service.route] = new CircuitBreaker(
    config.circuitBreaker.failureThreshold,
    config.circuitBreaker.recoveryTimeout
);
    }

    const breaker = breakers[service.route];

    // If circuit is OPEN, block requests immediately
    if (!breaker.canRequest()) {
        return (req, res) => {
            return res.status(503).json({
                success: false,
                message: "Circuit is OPEN. Service temporarily unavailable.",
            });
        };
    }

    return createProxyMiddleware({
        target: service.target,
        changeOrigin: true,
       proxyTimeout: config.proxyTimeout,
timeout: config.requestTimeout,

        on: {
            proxyReq: (proxyReq, req) => {
                proxyReq.setHeader("x-request-id", req.id);

                console.log(
                    `[${req.id}] ${req.method} ${req.originalUrl} -> ${service.target}`
                );
            },

            proxyRes: (proxyRes) => {
                // Reset circuit breaker on successful response
                breaker.success();
            },

            error: async (err, req, res) => {
                // Record a failed request
                breaker.failure();

                try {
                    await retryRequest(
    async () => {
        throw err;
    },
    config.retry.retries,
    config.retry.delay
);
                } catch (retryError) {
                    console.error("Proxy Error:", retryError.message);

                    if (!res.headersSent) {
                        res.status(502).json({
                            success: false,
                            message: "Service unavailable after retries",
                        });
                    }
                }
            },
        },
    });
};

module.exports = createProxy;