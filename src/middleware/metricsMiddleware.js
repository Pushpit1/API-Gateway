const metricsStore = require("../metrics/metricsStore");

const metricsMiddleware = (req, res, next) => {
    const start = Date.now();
    const route = req.baseUrl ? `${req.baseUrl}${req.path}` : req.path;
    const method = req.method;
    const reqId = req.id || req.reqid || "-";
    const ip = req.ip || req.socket.remoteAddress || "127.0.0.1";

    // Determine service name from route
    let service = "gateway";
    if (route.includes("/users")) service = "users";
    else if (route.includes("/products")) service = "products";
    else if (route.includes("/auth")) service = "auth";

    res.on("finish", () => {
        const duration = Date.now() - start;
        metricsStore.recordRequest(method, route, res.statusCode, duration, reqId, ip, service);
    });

    next();
};

module.exports = metricsMiddleware;
