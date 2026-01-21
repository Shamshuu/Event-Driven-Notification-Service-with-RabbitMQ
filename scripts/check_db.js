const mysql = require('mysql2/promise');
require('dotenv').config();

const checkDB = async () => {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            port: process.env.DB_PORT || 33070,
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASS || 'rootpassword',
            database: process.env.DB_NAME || 'notification_db'
        });

        const [rows] = await connection.execute('SELECT * FROM notifications ORDER BY created_at DESC LIMIT 5');
        console.log('--- Recent Notifications in DB ---');
        console.table(rows);

        await connection.end();
    } catch (error) {
        console.error('DB Check Failed:', error);
    }
};

checkDB();
