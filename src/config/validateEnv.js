const requiredEnv = [
    "PORT",
];

const validateEnv = () => {
    if (process.env.NODE_ENV === "test") {
        return;
    }

    const missing = requiredEnv.filter((key) => !process.env[key]);

    if (missing.length > 0) {
        console.error("❌ Missing required environment variables:");
        missing.forEach((key) => {
            console.error(`- ${key}`);
        });
        if (process.env.NODE_ENV === "production") {
            process.exit(1);
        }
    }

    if (!process.env.JWT_SECRET) {
        console.warn("⚠️ JWT_SECRET not set, using default development secret.");
    }

    console.log("✅ Environment configuration validated.");
};

module.exports = validateEnv;
