const amqp = require('amqplib');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config();

const emitEvent = async () => {
    const uri = process.env.RABBITMQ_URI || 'amqp://guest:guest@localhost:5672';
    try {
        const connection = await amqp.connect(uri);
        const channel = await connection.createChannel();
        await channel.assertExchange('order_events_exchange', 'direct', { durable: true });

        const event = {
            orderId: uuidv4(),
            customerId: uuidv4(),
            amount: Math.floor(Math.random() * 1000),
            status: 'CREATED',
            timestamp: new Date().toISOString(),
        };

        channel.publish(
            'order_events_exchange',
            'order.created',
            Buffer.from(JSON.stringify(event))
        );

        console.log(`Sent order.created event: ${JSON.stringify(event, null, 2)}`);
        await channel.close();
        await connection.close();
    } catch (error) {
        console.error('Error sending event:', error);
    }
};

emitEvent();
