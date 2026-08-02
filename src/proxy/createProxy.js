const { createProxyMiddleware } = require("http-proxy-middleware");

function createProxy(service) {
    return createProxyMiddleware({
        target: service.targets[0],
        changeOrigin: true,
        logLevel: "debug",

        pathRewrite: (path, req) => {
            console.log("Original:", path);

            // Express has already stripped the mount path.
            // Restore the backend route.
            if (req.baseUrl.endsWith("/users")) {
                return "/users";
            }

            if (req.baseUrl.endsWith("/products")) {
                return "/products";
            }

            return path;
        },

        on: {
            proxyReq: (proxyReq, req) => {
                console.log("\n========== PROXY ==========");
                console.log("baseUrl :", req.baseUrl);
                console.log("url     :", req.url);
                console.log("target  :", service.targets[0]);
                console.log("===========================\n");
            },

            proxyRes: (proxyRes) => {
                console.log("STATUS:", proxyRes.statusCode);
            },

            error: (err) => {
                console.error(err);
            },
        },
    });
}

module.exports = createProxy;