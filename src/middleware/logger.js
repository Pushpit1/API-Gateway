const logger = (req, res, next) => {
    const now = new Date();

    console.log(
        `[${now.toLocaleString()}] [${req.requestId || "N/A"}] ${req.method} ${req.originalUrl}`
    );

    next();
};

module.exports = logger;