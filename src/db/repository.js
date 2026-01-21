const pool = require('./connection');
const { v4: uuidv4 } = require('uuid');

const findNotificationByOrderId = async (orderId) => {
    const [rows] = await pool.execute(
        'SELECT * FROM notifications WHERE order_id = ?',
        [orderId]
    );
    return rows[0];
};

const createNotification = async (orderId, customerId, message) => {
    const id = uuidv4();
    await pool.execute(
        'INSERT INTO notifications (id, order_id, customer_id, message, status) VALUES (?, ?, ?, ?, ?)',
        [id, orderId, customerId, message, 'pending']
    );
    return id;
};

const updateNotificationStatus = async (notificationId, status) => {
    await pool.execute(
        'UPDATE notifications SET status = ? WHERE id = ?',
        [status, notificationId]
    );
};

module.exports = {
    findNotificationByOrderId,
    createNotification,
    updateNotificationStatus,
};
