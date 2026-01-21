const amqp = require('amqplib');
const config = require('../config');

let connection;
let channel;

const connectRabbitMQ = async () => {
    try {
        connection = await amqp.connect(config.rabbitmq.uri);
        channel = await connection.createChannel();
        console.log('Connected to RabbitMQ');

        // Exchanges
        await channel.assertExchange('order_events_exchange', 'direct', { durable: true });
        await channel.assertExchange('notification_events_exchange', 'direct', { durable: true });
        // DLX
        await channel.assertExchange('order_events_dlx', 'direct', { durable: true });

        // Queues
        await channel.assertQueue('order_created_dlq', { durable: true });
        await channel.bindQueue('order_created_dlq', 'order_events_dlx', 'order.created');

        await channel.assertQueue('order_created_queue', {
            durable: true,
            arguments: {
                'x-dead-letter-exchange': 'order_events_dlx',
            },
        });
        await channel.bindQueue('order_created_queue', 'order_events_exchange', 'order.created');

    } catch (error) {
        console.error('Failed to connect to RabbitMQ', error);
        process.exit(1);
    }
};

const getChannel = () => channel;

const publishNotificationSentEvent = async (notificationEvent) => {
    if (!channel) throw new Error('RabbitMQ channel not initialized');
    channel.publish(
        'notification_events_exchange',
        'notification.sent',
        Buffer.from(JSON.stringify(notificationEvent))
    );
    console.log('Published notification.sent event');
};

module.exports = {
    connectRabbitMQ,
    getChannel,
    publishNotificationSentEvent,
};
