require("dotenv").config();
const { createClient } = require("redis");

const redisHost = process.env.REDIS_HOST || "127.0.0.1";
const redisPort = process.env.REDIS_PORT || "6379";
const redisUrl = process.env.REDIS_URL || `redis://${redisHost}:${redisPort}`;

let isConnected = false;

const client = createClient({
    url: redisUrl,
    socket: {
        reconnectStrategy: (retries) => {
            if (retries > 3) {
                return false; // Stop retrying after 3 attempts
            }
            return Math.min(retries * 50, 500);
        },
        connectTimeout: 2000,
    },
});

client.on("connect", () => {
    isConnected = true;
    console.log("✅ Redis Connected");
});

client.on("ready", () => {
    isConnected = true;
    console.log("✅ Redis Ready");
});

client.on("error", (err) => {
    isConnected = false;
    // Suppress spammy reconnection errors in dev/test when redis is not running
    if (process.env.NODE_ENV !== "test") {
        console.warn("⚠️ Redis Warning (caching/store degraded):", err.message);
    }
});

client.on("end", () => {
    isConnected = false;
});

// Non-blocking connection attempt
(async () => {
    // Only attempt to connect if not explicitly disabled
    if (process.env.DISABLE_REDIS === "true") {
        return;
    }
    try {
        await client.connect();
    } catch (err) {
        isConnected = false;
        if (process.env.NODE_ENV !== "test") {
            console.warn("⚠️ Redis unavailable on startup, operating in fallback mode.");
        }
    }
})();

client.isReadyAndConnected = () => isConnected && client.isOpen;

module.exports = client;
