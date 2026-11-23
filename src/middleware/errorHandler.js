const errorHandler = (err, req, res, next) => {
    const isProduction = process.env.NODE_ENV === "production";
    const status = err.status || err.statusCode || 500;
    const reqId = req.id || req.reqid || "-";

    const log = {
        timestamp: new Date().toISOString(),
        level: "ERROR",
        requestId: reqId,
        method: req.method,
        path: req.originalUrl,
        status,
        message: err.message,
        stack: isProduction ? undefined : err.stack,
        ip: req.ip,
    };

    if (process.env.NODE_ENV !== "test") {
        console.error(JSON.stringify(log));
    }

    if (res.headersSent) {
        return next(err);
    }

    res.status(status).json({
        success: false,
        message: isProduction && status === 500 ? "Internal Server Error" : err.message || "Internal Server Error",
        statusCode: status,
        requestId: reqId,
    });
};

module.exports = errorHandler;
