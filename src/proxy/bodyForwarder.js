function bodyForwarder(proxyReq, req) {
    if (!req.body || !["POST", "PUT", "PATCH", "DELETE"].includes(req.method)) {
        return;
    }

    const contentType = req.headers["content-type"] || "";

    if (contentType.includes("application/json") || typeof req.body === "object") {
        const bodyData = JSON.stringify(req.body);
        proxyReq.setHeader("Content-Type", "application/json");
        proxyReq.setHeader("Content-Length", Buffer.byteLength(bodyData));
        proxyReq.write(bodyData);
    } else if (typeof req.body === "string") {
        proxyReq.setHeader("Content-Length", Buffer.byteLength(req.body));
        proxyReq.write(req.body);
    }
}

module.exports = bodyForwarder;
