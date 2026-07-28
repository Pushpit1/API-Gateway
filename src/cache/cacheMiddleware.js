const redis = require("./redisClient");

async function cache(req, res, next) {
    if (req.method !== "GET") {
        return next();
    }

    const key = req.originalUrl;

    try {
        const cached = await redis.get(key);

        if (cached) {
            console.log("🟢 Cache Hit:", key);

            return res.json(JSON.parse(cached));
        }

        console.log("🔴 Cache Miss:", key);

        const originalJson = res.json.bind(res);

        res.json = async (body) => {
            await redis.setEx(
                key,
                60,
                JSON.stringify(body)
            );

            return originalJson(body);
        };

        next();
    } catch (err) {
        console.error("Cache Error:", err.message);
        next();
    }
}

module.exports = cache;