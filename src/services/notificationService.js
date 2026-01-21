const repository = require('../db/repository');
const rabbitClient = require('../rabbitmq/client');

const processOrderCreatedEvent = async (event) => {
    const { orderId, customerId, amount, status } = event;
    console.log(`Processing order.created event for orderId: ${orderId}`);

    // 1. Idempotency Check
    const existingNotification = await repository.findNotificationByOrderId(orderId);
    if (existingNotification) {
        console.log(`Notification already exists for orderId: ${orderId}. Skipping.`);
        return;
    }

    // 2. Generate Notification Message
    const message = `Order ${orderId} for customer ${customerId} has been created. Amount: ${amount}`;

    // 3. Save to DB (pending)
    const notificationId = await repository.createNotification(orderId, customerId, message);
    console.log(`Notification created with ID: ${notificationId}`);

    // 4. Mark as Sent
    await repository.updateNotificationStatus(notificationId, 'sent');
    console.log(`Notification ${notificationId} marked as sent.`);

    // 5. Publish notification.sent event
    const notificationEvent = {
        notificationId,
        orderId,
        customerId,
        status: 'SENT',
    };
    await rabbitClient.publishNotificationSentEvent(notificationEvent);
};

module.exports = {
    processOrderCreatedEvent,
};
