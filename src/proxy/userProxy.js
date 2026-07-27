const { createProxyMiddleware } = require("http-proxy-middleware");

module.exports = createProxyMiddleware({
    target: process.env.USER_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: (path) => {
        console.log("Incoming path:", path);
        return "/users" + path;
    },
    logLevel: "debug"
});