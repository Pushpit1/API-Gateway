const { createProxyMiddleware } = require("http-proxy-middleware");
const services = require("../config/services");

const productProxy = createProxyMiddleware({
    target: services.products.target,
    changeOrigin: true,
    pathRewrite: (path) => services.products.route + path,
});

module.exports = productProxy;