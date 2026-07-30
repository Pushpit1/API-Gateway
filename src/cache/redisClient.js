const { createClient } = require("redis");

const client = createClient({
    url: `redis://${process.env.REDIS_HOST}:${process.env.REDIS_PORT}`,
});

client.on("connect", () => {
    console.log("✅ Redis Connected");
});

client.on("ready", () => {
    console.log("✅ Redis Ready");
});

client.on("error", (err) => {
    console.error("Redis Error:", err.message);
});

(async () => {
    try {
        await client.connect();
    } catch (err) {
        console.error("Failed to connect to Redis:", err.message);
    }
})();

module.exports = client;