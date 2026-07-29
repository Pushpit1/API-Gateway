function proxyLogger(req) {
    console.log(
        `[${req.reqid}] ${req.method} ${req.originalUrl} -> ${req.target}`
    );
}

module.exports = proxyLogger;