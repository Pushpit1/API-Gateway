const amqp = require("amqplib");

let connection;
let channel;

async function connectRabbitMQ() {
    try {
        connection = await amqp.connect(
            "amqp://guest:guest@rabbitmq:5672"
        );

        channel = await connection.createChannel();

        console.log("✅ RabbitMQ Connected");

        return channel;
    } catch (err) {
        console.error("❌ RabbitMQ Connection Failed", err);
    }
}

function getChannel() {
    return channel;
}

module.exports = {
    connectRabbitMQ,
    getChannel,
};