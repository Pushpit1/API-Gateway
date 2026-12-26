const requiredEnv = [
    "PORT",
    "JWT_SECRET",
    "USER_SERVICE_URL",
    "PRODUCT_SERVICE_URL",
];

const validateEnv = () => {
    const missing = requiredEnv.filter(
        (key) => !process.env[key]
    );

    if (missing.length > 0) {
        console.error(
            "❌ Missing required environment variables:"
        );

        missing.forEach((key) => {
            console.error(`- ${key}`);
        });

        process.exit(1);
    }

    console.log("✅ Environment configuration validated.");
};

module.exports = validateEnv;