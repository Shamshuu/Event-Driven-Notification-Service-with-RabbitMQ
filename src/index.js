const app = require('./app');
const config = require('./config');
const { connectRabbitMQ, getChannel } = require('./rabbitmq/client');
const { processOrderCreatedEvent } = require('./services/notificationService');

const startServer = async () => {
    // Connect to RabbitMQ
    await connectRabbitMQ();
    const channel = getChannel();

    // Start Consumer
    console.log('Waiting for messages in order_created_queue...');
    channel.consume('order_created_queue', async (msg) => {
        if (msg === null) return;
        try {
            const event = JSON.parse(msg.content.toString());
            await processOrderCreatedEvent(event);
            channel.ack(msg);
        } catch (error) {
            console.error('Error processing message:', error);
            // Nack and do not requeue, sending to DLQ
            channel.nack(msg, false, false);
        }
    });

    // Start Express for Health Check
    app.listen(config.port, () => {
        console.log(`Notification Service listening on port ${config.port}`);
    });
};

startServer().catch((err) => {
    console.error('Failed to start server:', err);
});
