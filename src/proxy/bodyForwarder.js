function bodyForwarder(proxyReq, req) {
    if (
        req.body &&
        ["POST", "PUT", "PATCH"].includes(req.method)
    ) {
        const bodyData = JSON.stringify(req.body);

        proxyReq.setHeader(
            "Content-Type",
            "application/json"
        );

        proxyReq.setHeader(
            "Content-Length",
            Buffer.byteLength(bodyData)
        );

        proxyReq.write(bodyData);
    }
}

module.exports = bodyForwarder;