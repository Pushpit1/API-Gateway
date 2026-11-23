const rateLimit = require("express-rate-limit");
const { RedisStore } = require("rate-limit-redis");
const redis = require("../cache/redisClient");

const windowMs = Number(process.env.RATE_LIMIT_WINDOW_MS) || 60 * 1000;
const maxRequests = Number(process.env.RATE_LIMIT_MAX) || 100;

// Create store defensively: use Redis when connected, otherwise memory
const getStore = () => {
    try {
        if (redis.isReadyAndConnected && redis.isReadyAndConnected()) {
            return new RedisStore({
                sendCommand: (...args) => redis.sendCommand(args),
            });
        }
    } catch (err) {
        // Fall back to default in-memory store
    }
    return undefined; // express-rate-limit uses built-in MemoryStore by default
};

const limiter = rateLimit({
    windowMs,
    max: maxRequests,
    standardHeaders: true,
    legacyHeaders: false,
    store: getStore(),
    message: {
        success: false,
        message: "Too many requests, please try again later.",
    },
});

module.exports = limiter;
