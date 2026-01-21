const amqp = require('amqplib');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config();

const verifyIdempotency = async () => {
    const uri = process.env.RABBITMQ_URI || 'amqp://guest:guest@localhost:56730';
    try {
        const connection = await amqp.connect(uri);
        const channel = await connection.createChannel();
        await channel.assertExchange('order_events_exchange', 'direct', { durable: true });

        const orderId = uuidv4();
        const customerId = uuidv4();
        const event = {
            orderId,
            customerId,
            amount: 100,
            status: 'CREATED',
        };

        console.log(`Sending first event: ${orderId}`);
        channel.publish('order_events_exchange', 'order.created', Buffer.from(JSON.stringify(event)));

        // Wait a bit
        await new Promise(resolve => setTimeout(resolve, 2000));

        console.log(`Sending duplicate event: ${orderId}`);
        channel.publish('order_events_exchange', 'order.created', Buffer.from(JSON.stringify(event)));

        console.log('Events sent. Check logs to confirm the second one was skipped.');

        await channel.close();
        await connection.close();
    } catch (error) {
        console.error(error);
    }
};

verifyIdempotency();
