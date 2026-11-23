const amqp = require("amqplib");

let connection;
let channel;

async function connectRabbitMQ() {
    try {
        const rabbitUrl = process.env.RABBITMQ_URL || `amqp://${process.env.RABBITMQ_USER || "guest"}:${process.env.RABBITMQ_PASSWORD || "guest"}@${process.env.RABBITMQ_HOST || "rabbitmq"}:5672`;
        connection = await amqp.connect(rabbitUrl);

        channel = await connection.createChannel();

        console.log("✅ RabbitMQ Connected");

        return channel;
    } catch (err) {
        console.warn("⚠️ RabbitMQ Connection Failed (continuing with degraded messaging):", err.message);
    }
}

function getChannel() {
    return channel;
}

module.exports = {
    connectRabbitMQ,
    getChannel,
};