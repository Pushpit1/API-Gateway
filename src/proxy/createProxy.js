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

            error: (err, req, res) => {
                console.error(
                    `[Proxy Error] ${req.method} ${req.originalUrl}`
                );

                if (!res.headersSent) {
                    res.status(502).json({
                        success: false,
                        message: "Service unavailable",
                    });
                }
            },
        },
    });
};

module.exports = createProxy;