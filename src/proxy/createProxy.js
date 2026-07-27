const { createProxyMiddleware } = require("http-proxy-middleware");

const createProxy = (service) => {
    return createProxyMiddleware({
        target: service.target,
        changeOrigin: true,
        pathRewrite: (path) => service.route + path,
    });
};

module.exports = createProxy;