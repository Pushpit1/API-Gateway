module.exports = {
    port: process.env.PORT,

    proxyTimeout: Number(process.env.PROXY_TIMEOUT),

    requestTimeout: Number(process.env.REQUEST_TIMEOUT),

    retry: {
        retries: Number(process.env.RETRY_COUNT),
        delay: Number(process.env.RETRY_DELAY),
    },

    circuitBreaker: {
        failureThreshold: Number(
            process.env.CIRCUIT_FAILURE_THRESHOLD
        ),
        recoveryTimeout: Number(
            process.env.CIRCUIT_RECOVERY_TIMEOUT
        ),
    },
};