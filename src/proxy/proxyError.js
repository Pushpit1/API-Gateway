async function proxyError(
    err,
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
        console.error("Proxy Error:", retryError.message);

        if (res.headersSent) return;

        const timeoutErrors = [
            "ETIMEDOUT",
            "ECONNABORTED",
            "ESOCKETTIMEDOUT",
        ];

        if (timeoutErrors.includes(retryError.code)) {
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