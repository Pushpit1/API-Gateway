const { getChannel } = require("./rabbitmq");

const EXCHANGE = "events";

async function publishUserCreated(user) {
    const channel = getChannel();

    await channel.assertExchange(
        EXCHANGE,
        "topic",
        {
            durable: true,
        }
    );

    channel.publish(
        EXCHANGE,
        "user.created",
        Buffer.from(JSON.stringify(user)),
        {
            persistent: true,
        }
    );

    console.log("📤 Published user.created");
}

module.exports = {
    publishUserCreated,
};