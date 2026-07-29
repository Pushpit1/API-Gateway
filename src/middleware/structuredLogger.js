module.exports = (req, res, next) => {

    const start = Date.now();

    res.on("finish", () => {

        const log = {
            timestamp: new Date().toISOString(),
            requestId: req.requestId,
            method: req.method,
            path: req.originalUrl,
            status: res.statusCode,
            duration: Date.now() - start,
            ip: req.ip,
        };

        console.log(JSON.stringify(log));
    });

    next();
};