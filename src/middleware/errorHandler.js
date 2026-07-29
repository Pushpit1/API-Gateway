const errorHandler = (err, req, res, next) => {

    const log = {
        timestamp: new Date().toISOString(),
        level: "ERROR",
        requestId: req.reqid,
        method: req.method,
        path: req.originalUrl,
        status: err.status || 500,
        message: err.message,
        stack: err.stack,
        ip: req.ip,
    };

    console.error(JSON.stringify(log));

    res.status(err.status || 500).json({
        success: false,
        message: err.message || "Internal Server Error",
    });
};

module.exports = errorHandler;