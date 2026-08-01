const { getChannel } = require("./rabbitmq");

const EXCHANGE = "events";

const DLX = "dead-letter-exchange";
const DLQ = "dead-letter-queue";

const RETRY_EXCHANGE = "retry-exchange";
const RETRY_QUEUE = "retry-queue";

async function consumeUserCreated() {

    const channel = getChannel();

    // Main Exchange
    await channel.assertExchange(EXCHANGE, "topic", {
        durable: true,
    });

    // Retry Exchange
    await channel.assertExchange(RETRY_EXCHANGE, "direct", {
        durable: true,
    });

    // Dead Letter Exchange
    await channel.assertExchange(DLX, "direct", {
        durable: true,
    });

    // Dead Letter Queue
    await channel.assertQueue(DLQ, {
        durable: true,
    });

    await channel.bindQueue(
        DLQ,
        DLX,
        "dead"
    );

    // Retry Queue
    await channel.assertQueue(RETRY_QUEUE, {
        durable: true,

        arguments: {
            "x-message-ttl": 5000,
            "x-dead-letter-exchange": EXCHANGE,
            "x-dead-letter-routing-key": "user.created",
        },
    });

    await channel.bindQueue(
        RETRY_QUEUE,
        RETRY_EXCHANGE,
        "retry"
    );

    // Main Queue
    const queue = await channel.assertQueue(
        "product.user.created",
        {
            durable: true,

            arguments: {
                "x-dead-letter-exchange": DLX,
                "x-dead-letter-routing-key": "dead",
            },
        }
    );

    await channel.bindQueue(
        queue.queue,
        EXCHANGE,
        "user.created"
    );

    channel.consume(queue.queue, (msg) => {

        try {

            const user = JSON.parse(msg.content.toString());

            console.log("📥 User Created Event");
            console.log(user);

            channel.ack(msg);

        } catch (err) {

            console.error("❌ Processing Failed");
            console.error(err.message);

            const headers = msg.properties.headers || {};
            const retries = headers["x-retries"] || 0;

            if (retries < 1) {

                channel.publish(
                    RETRY_EXCHANGE,
                    "retry",
                    msg.content,
                    {
                        persistent: true,

                        headers: {
                            "x-retries": retries + 1,
                        },
                    }
                );

                console.log("🔄 Sent to Retry Queue");

                channel.ack(msg);

            } else {

                console.log("☠️ Sent to DLQ");

                channel.nack(
                    msg,
                    false,
                    false
                );

            }

        }

    });

}

module.exports = {
    consumeUserCreated,
};