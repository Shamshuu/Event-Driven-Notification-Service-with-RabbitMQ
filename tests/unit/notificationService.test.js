const notificationService = require('../../src/services/notificationService');
const repository = require('../../src/db/repository');
const rabbitClient = require('../../src/rabbitmq/client');

jest.mock('../../src/db/repository');
jest.mock('../../src/rabbitmq/client');

describe('Notification Service', () => {
    afterEach(() => {
        jest.clearAllMocks();
    });

    it('should process a new order.created event successfully', async () => {
        const event = {
            orderId: 'order-1',
            customerId: 'cust-1',
            amount: 100,
            status: 'CREATED',
        };

        repository.findNotificationByOrderId.mockResolvedValue(null);
        repository.createNotification.mockResolvedValue('notif-1');

        await notificationService.processOrderCreatedEvent(event);

        expect(repository.findNotificationByOrderId).toHaveBeenCalledWith('order-1');
        expect(repository.createNotification).toHaveBeenCalledWith('order-1', 'cust-1', expect.stringContaining('Order order-1'));
        expect(repository.updateNotificationStatus).toHaveBeenCalledWith('notif-1', 'sent');
        expect(rabbitClient.publishNotificationSentEvent).toHaveBeenCalledWith({
            notificationId: 'notif-1',
            orderId: 'order-1',
            customerId: 'cust-1',
            status: 'SENT',
        });
    });

    it('should check for idempotency and skip if notification exists', async () => {
        const event = {
            orderId: 'order-1',
            customerId: 'cust-1',
            amount: 100,
            status: 'CREATED',
        };

        repository.findNotificationByOrderId.mockResolvedValue({ id: 'existing-id' });

        await notificationService.processOrderCreatedEvent(event);

        expect(repository.createNotification).not.toHaveBeenCalled();
        expect(rabbitClient.publishNotificationSentEvent).not.toHaveBeenCalled();
    });
});
