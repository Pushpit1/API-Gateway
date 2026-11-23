const redis = require("./redisClient");

async function cache(req, res, next) {
    if (req.method !== "GET") {
        return next();
    }

    // Bypass cache if redis is not ready
    if (!redis.isReadyAndConnected || !redis.isReadyAndConnected()) {
        return next();
    }

    const key = `cache:${req.originalUrl}`;

    try {
        const cached = await redis.get(key);

        if (cached) {
            res.setHeader("X-Cache", "HIT");
            return res.json(JSON.parse(cached));
        }

        res.setHeader("X-Cache", "MISS");

        const originalJson = res.json.bind(res);

        res.json = async (body) => {
            try {
                if (res.statusCode >= 200 && res.statusCode < 300) {
                    await redis.setEx(key, 60, JSON.stringify(body));
                }
            } catch (err) {
                // Silently ignore cache write failures
            }
            return originalJson(body);
        };

        next();
    } catch (err) {
        next();
    }
}

module.exports = cache;
