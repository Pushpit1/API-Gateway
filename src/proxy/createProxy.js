const { createProxyMiddleware } = require("http-proxy-middleware");

const createProxy = (service) => {
    return createProxyMiddleware({
        target: service.target,
        changeOrigin: true,

        pathRewrite: (path) => service.route + path,

        on: {
            proxyReq: (proxyReq, req) => {
                console.log(
                    `[Proxy] ${req.method} ${req.originalUrl} -> ${service.target}`
                );
            },
        },
    });
};

module.exports = createProxy;