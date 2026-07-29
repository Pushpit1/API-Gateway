async function proxyError(
    err,
    req,
    res,
    breaker,
    retryRequest,
    config
) {
    breaker.failure();

    try {
        await retryRequest(
            async () => {
                throw err;
            },
            config.retry.retries,
            config.retry.delay
        );
    } catch (retryError) {

        const status = [
            "ETIMEDOUT",
            "ECONNABORTED",
            "ESOCKETTIMEDOUT",
        ].includes(retryError.code)
            ? 504
            : 502;

        const log = {
            timestamp: new Date().toISOString(),
            level: "ERROR",
            requestId: req.reqid,
            method: req.method,
            path: req.originalUrl,
            status,
            code: retryError.code,
            message: retryError.message,
            ip: req.ip,
        };

        console.error(JSON.stringify(log));

        if (res.headersSent) return;

        if (status === 504) {
            return res.status(504).json({
                success: false,
                message: "Gateway Timeout",
            });
        }

        return res.status(502).json({
            success: false,
            message: "Bad Gateway",
        });
    }
}

module.exports = proxyError;