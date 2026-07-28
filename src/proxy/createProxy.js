const { createProxyMiddleware } = require("http-proxy-middleware");

const CircuitBreaker = require("../utils/circuitBreaker");
const LoadBalancer = require("../utils/loadBalancer");

const retryRequest = require("../utils/retryRequest");
const config = require("../config");

const bodyForwarder = require("./bodyForwarder");
const proxyLogger = require("./proxyLogger");
const proxyError = require("./proxyError");

const breakers = {};
const balancers = {};

function createProxy(service) {
    if (!breakers[service.route]) {
        breakers[service.route] = new CircuitBreaker(
            config.circuitBreaker.failureThreshold,
            config.circuitBreaker.recoveryTimeout
        );
    }

    const breaker = breakers[service.route];

    if (!balancers[service.route]) {
        balancers[service.route] = new LoadBalancer(
            service.targets
        );
    }

    const balancer = balancers[service.route];

    return createProxyMiddleware({
        router: () => {
            const target = balancer.next();

            console.log(
                `➡️ ${service.route} -> ${target}`
            );

            return target;
        },

        changeOrigin: true,

        proxyTimeout: config.proxyTimeout,
        timeout: config.requestTimeout,

        pathRewrite: (path) => {
            return service.route + path;
        },

        on: {
            proxyReq: (proxyReq, req) => {
                // Existing header
                proxyReq.setHeader(
                    "x-request-id",
                    req.id
                );

                // Gateway headers
                proxyReq.setHeader(
                    "x-gateway",
                    "Production API Gateway"
                );

                proxyReq.setHeader(
                    "x-gateway-version",
                    "1.0"
                );

                proxyReq.setHeader(
                    "x-forwarded-by",
                    "Node API Gateway"
                );

                bodyForwarder(proxyReq, req);

                proxyLogger(req, service);
            },

            proxyRes: () => {
                breaker.success();
            },

            error: async (err, req, res) => {
                await proxyError(
                    err,
                    res,
                    breaker,
                    retryRequest,
                    config
                );
            },
        },
    });
}

module.exports = createProxy;