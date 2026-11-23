const amqp = require("amqplib");

let connection = null;
let channel = null;
let isConnected = false;

async function connectRabbitMQ() {
    if (process.env.DISABLE_RABBITMQ === "true" || process.env.NODE_ENV === "test") {
        return null;
    }

    const rabbitHost = process.env.RABBITMQ_HOST || (process.env.NODE_ENV === "production" ? "rabbitmq" : "127.0.0.1");
    const rabbitUrl = process.env.RABBITMQ_URL || `amqp://${process.env.RABBITMQ_USER || "guest"}:${process.env.RABBITMQ_PASSWORD || "guest"}@${rabbitHost}:5672`;

    try {
        connection = await amqp.connect(rabbitUrl, { timeout: 3000 });
        channel = await connection.createChannel();
        isConnected = true;
        console.log("✅ RabbitMQ Connected");

        connection.on("error", (err) => {
            isConnected = false;
            console.warn("⚠️ RabbitMQ Connection Error:", err.message);
        });

        connection.on("close", () => {
            isConnected = false;
            console.log("ℹ️ RabbitMQ Connection Closed");
        });

        return channel;
    } catch (err) {
        isConnected = false;
        console.warn(`⚠️ RabbitMQ unavailable (${err.message}), continuing without message broker.`);
        return null;
    }
}

function getChannel() {
    return isConnected ? channel : null;
}

module.exports = {
    connectRabbitMQ,
    getChannel,
};
