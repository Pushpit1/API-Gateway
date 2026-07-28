function proxyLogger(req, service) {
    console.log(
        `[${req.id}] ${req.method} ${req.originalUrl} -> ${service.target}${service.route}${req.url}`
    );
}

module.exports = proxyLogger;