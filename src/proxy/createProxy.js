const { createProxyMiddleware } = require("http-proxy-middleware");
const bodyForwarder = require("./bodyForwarder");

function createProxy(service) {
    return createProxyMiddleware({
        target: service.targets[0],
        changeOrigin: true,
        logLevel: "debug",

        pathRewrite: (path, req) => {
            console.log("\n========== PATH REWRITE ==========");
            console.log("Original Path :", path);
            console.log("Base URL      :", req.baseUrl);
            console.log("URL           :", req.url);

            // /api/v1/auth/login -> /auth/login
            if (req.baseUrl.endsWith("/auth")) {
                return "/auth" + path;
            }

            // /api/v1/users -> /users
            if (req.baseUrl.endsWith("/users")) {
                return "/users" + path;
            }

            // /api/v1/products -> /products
            if (req.baseUrl.endsWith("/products")) {
                return "/products" + path;
            }

            return path;
        },

        on: {
            proxyReq: (proxyReq, req) => {
                // Forward JSON body for POST/PUT/PATCH requests
                bodyForwarder(proxyReq, req);

                console.log("\n========== PROXY REQUEST ==========");
                console.log("Method :", req.method);
                console.log("BaseUrl:", req.baseUrl);
                console.log("URL    :", req.url);
                console.log("Target :", service.targets[0]);
                console.log("===================================\n");
            },

            proxyRes: (proxyRes) => {
                console.log(
                    `✅ Proxy Response Status: ${proxyRes.statusCode}`
                );
            },

            error: (err) => {
                console.error("\n========== PROXY ERROR ==========");
                console.error(err);
                console.error("=================================\n");
            },
        },
    });
}

module.exports = createProxy;