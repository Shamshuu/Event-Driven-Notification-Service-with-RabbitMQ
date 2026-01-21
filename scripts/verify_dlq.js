const amqp = require('amqplib');
require('dotenv').config();

const verifyDLQ = async () => {
    const uri = process.env.RABBITMQ_URI || 'amqp://guest:guest@localhost:56730';
    try {
        const connection = await amqp.connect(uri);
        const channel = await connection.createChannel();
        await channel.assertExchange('order_events_exchange', 'direct', { durable: true });

        console.log('Sending malformed JSON...');
        channel.publish('order_events_exchange', 'order.created', Buffer.from('This is not JSON'));

        await new Promise(resolve => setTimeout(resolve, 1000));

        const dlqMsg = await channel.get('order_created_dlq', { noAck: true });
        if (dlqMsg) {
            console.log('DLQ Verification Passed: Message found in order_created_dlq.');
            console.log('Content:', dlqMsg.content.toString());
        } else {
            console.log('DLQ Verification Failed: No message in DLQ yet.');
        }

        await channel.close();
        await connection.close();
    } catch (error) {
        console.error(error);
    }
};

verifyDLQ();
