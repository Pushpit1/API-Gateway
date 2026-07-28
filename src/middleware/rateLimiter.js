const rateLimit = require("express-rate-limit");
const { RedisStore } = require("rate-limit-redis");
const redis = require("../cache/redisClient");

const limiter = rateLimit({
    windowMs: 60 * 1000,
    max: 100,

    standardHeaders: true,
    legacyHeaders: false,

    store: new RedisStore({
        sendCommand: (...args) => redis.sendCommand(args),
    }),

    message: {
        success: false,
        message: "Too many requests, please try again later.",
    },
});

module.exports = limiter;