const { createProxyMiddleware } = require("http-proxy-middleware");
const CircuitBreaker = require("../utils/circuitBreaker");
const retryRequest = require("../utils/retryRequest");
const config = require("../config");

const breakers = {};

const createProxy = (service) => {
    if (!breakers[service.route]) {
        breakers[service.route] = new CircuitBreaker(
            config.circuitBreaker.failureThreshold,
            config.circuitBreaker.recoveryTimeout
        );
    }

    const breaker = breakers[service.route];

    return createProxyMiddleware({
        target: service.target,
        changeOrigin: true,

        proxyTimeout: config.proxyTimeout,
        timeout: config.requestTimeout,

        /**
         * Express has already stripped the mount path.
         * req.url is "/".
         * We prepend the backend route.
         */
        pathRewrite: (path, req) => {
    console.log("pathRewrite:");
    console.log("  path      =", path);
    console.log("  req.url   =", req.url);
    console.log("  original  =", req.originalUrl);

    return service.route + path;
},

        on: {
            proxyReq: (proxyReq, req) => {
                proxyReq.setHeader("x-request-id", req.id);
                if (
    req.body &&
    ["POST", "PUT", "PATCH"].includes(req.method)
) {
    const bodyData = JSON.stringify(req.body);

    proxyReq.setHeader(
        "Content-Type",
        "application/json"
    );

    proxyReq.setHeader(
        "Content-Length",
        Buffer.byteLength(bodyData)
    );

    proxyReq.write(bodyData);
}

                console.log(
                    `[${req.id}] ${req.method} ${req.originalUrl} -> ${service.target}${service.route}${req.url}`
                );
            },

            proxyRes: () => {
                breaker.success();
            },

            error: async (err, req, res) => {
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