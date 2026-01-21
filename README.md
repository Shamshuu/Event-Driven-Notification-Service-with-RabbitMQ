# Event-Driven Notification Service

A robust, event-driven notification microservice built with **Node.js**, **RabbitMQ**, and **MySQL**. This service demonstrates core Event-Driven Architecture (EDA) principles, including asynchronous message consumption, idempotency, and fault tolerance via Dead-Letter Queues (DLQ).

## 🚀 Features

- **Event-Driven Architecture**: Decoupled communication using RabbitMQ.
- **Idempotency**: Ensures that processing the same `order.created` event multiple times does not result in duplicate notifications.
- **Fault Tolerance**: Automatically routes malformed or failed messages to a Dead-Letter Queue (DLQ) after retries.
- **Persistence**: Stores notification history and status in a MySQL database.
- **Confirmation Mechanism**: Publishes a `notification.sent` event upon successful processing.
- **Dockerized**: Fully containerized environment using Docker Compose for easy setup.

## 🛠️ Architecture

- **Service**: Node.js (Express for health checks, amqplib for RabbitMQ)
- **Message Broker**: RabbitMQ (Management Plugin enabled)
- **Database**: MySQL 8.0
- **Containerization**: Docker & Docker Compose

### Exchanges & Queues
- **Exchanges**:
  - `order_events_exchange` (Direct)
  - `notification_events_exchange` (Direct)
  - `order_events_dlx` (Dead Letter Exchange)
- **Queues**:
  - `order_created_queue`: Bound to `order.created`
  - `order_created_dlq`: Bound to `order_events_dlx` (for failed messages)

## 📋 Prerequisites

- **Docker** and **Docker Compose** installed on your machine.
- **Node.js** (Optional, only if you want to run verification scripts locally outside of Docker).

## ⚙️ Setup & Running

### 1. Clone the Repository
```bash
git clone https://github.com/Shamshuu/Event-Driven-Notification-Service-with-RabbitMQ
cd Event-Driven-Notification-Service-with-RabbitMQ
```

### 2. Configuration
The project comes with a default `.env` file and `docker-compose.yml` configured to work out of the box.
**Note**: To avoid port conflicts with existing services on your machine, this project uses high-range ports by default:
- **RabbitMQ**: 56730 (Protocol), 15673 (Management UI)
- **MySQL**: 33070
- **Service**: 30010

### 3. Start the Application
Run the following command to build and start all services:
```bash
docker-compose up -d --build
```
*Wait a few moments for RabbitMQ and MySQL to initialize. The `notification-service` will wait for them to be healthy before starting.*

### 4. Verify Services
Check if containers are running:
```bash
docker ps
```
You should see `rabbitmq`, `mysql`, and `notification-service` containers.

- **RabbitMQ Dashboard**: [http://localhost:15673](http://localhost:15673) (User: `guest`, Pass: `guest`)
- **Health Check**: [http://localhost:30010/health](http://localhost:30010/health)

## 🧪 Testing & Verification

### Run Unit Tests
To run unit tests for the core logic (idempotency, notification generation):
```bash
npm install
npm test
```

### Manual Verification (End-to-End)
Helper scripts are provided in the `scripts/` directory to simulate events and verify system behavior.

**1. Send a Test Event (`order.created`)**
This script publishes a valid order event to RabbitMQ.
```bash
node scripts/emit_event.js
```

**2. Check Logs**
View the service logs to see the event being processed:
```bash
docker-compose logs -f notification-service
```
*Expected Output:*
```
Processing order.created event for orderId: ...
Notification created with ID: ...
Notification ... marked as sent.
Published notification.sent event
```

**3. Verify Idempotency**
Run the idempotency verification script, which sends the same event twice.
```bash
node scripts/verify_idempotency.js
```
*The logs should show the second event being skipped.*

**4. Verify Dead-Letter Queue (DLQ)**
Run the DLQ verification script, which sends a malformed non-JSON message.
```bash
node scripts/verify_dlq.js
```
*The message should appear in the `order_created_dlq`.*

**5. Check Database**
Query the MySQL database to see stored notifications.
```bash
node scripts/check_db.js
```

## 📂 Project Structure

```
.
├── src/
│   ├── config/             # Configuration loader
│   ├── db/                 # Database connection and repository models
│   ├── rabbitmq/           # RabbitMQ connection and client logic
│   ├── services/           # Business logic (Notification processing)
│   ├── app.js              # Express app setup
│   └── index.js            # Main entry point
├── scripts/                # Verification scripts
├── tests/                  # Unit tests
├── Dockerfile              # Service dockerfile
├── docker-compose.yml      # Orchestration
└── init.sql                # Database initialization schema
```