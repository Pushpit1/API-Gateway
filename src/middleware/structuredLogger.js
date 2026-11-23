module.exports = (req, res, next) => {
    const start = Date.now();

    res.on("finish", () => {
        const log = {
            timestamp: new Date().toISOString(),
            requestId: req.id || req.reqid,
            method: req.method,
            path: req.originalUrl,
            status: res.statusCode,
            duration: Date.now() - start,
            ip: req.ip,
        };

        // Avoid logging full payload or headers that might contain tokens
        if (process.env.LOG_LEVEL === "debug" || process.env.NODE_ENV !== "test") {
            console.log(JSON.stringify(log));
        }
    });

    next();
};
