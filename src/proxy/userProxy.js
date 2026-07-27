const { createProxyMiddleware } = require("http-proxy-middleware");
const services = require("../config/services");

const userProxy = createProxyMiddleware({
    target: services.users.target,
    changeOrigin: true,
    pathRewrite: (path) => services.users.route + path,
});

module.exports = userProxy;