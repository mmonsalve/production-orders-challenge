# Production Orders Challenge

Mini Production Orders system built with Directus, NestJS and NextJS.

## Overview

This application allows users to:

* Create production orders
* List production orders
* Detect scheduling conflicts between planned orders
* Automatically reschedule conflicting orders
* Persist production data using Directus and SQLite

The solution is implemented as a monorepo using Yarn Workspaces.

---

## Tech Stack

### Frontend

* NextJS
* TypeScript
* Ant Design

### Backend

* NestJS
* TypeScript

### CMS / Data Layer

* Directus
* SQLite

### Infrastructure

* Docker Compose

### Shared Packages

* Scheduler package
* Shared Types package

---

## Project Structure

```text
apps/
  api/
  web/

packages/
  scheduler/
  types/

directus-data/

docker-compose.yml
```

### apps/api

NestJS backend application.

Responsibilities:

* Retrieve production orders from Directus
* Create production orders
* Execute conflict rescheduling
* Persist updates back to Directus

### apps/web

NextJS frontend application.

Responsibilities:

* Display production orders
* Create production orders
* Trigger conflict rescheduling

### packages/scheduler

Contains the production scheduling algorithm and unit tests.

### packages/types

Contains shared TypeScript types used across applications.

---

## Scheduling Rules

Only orders with status:

```text
planned
```

are considered by the scheduling algorithm.

When conflicts are detected:

1. Orders are sorted by creation date.
2. Earlier orders keep their original schedule.
3. Later orders are moved to start immediately after the previous order ends.
4. Original duration is preserved.
5. Updated dates are persisted to Directus.

Example:

```text
Order A
2026-06-03 -> 2026-06-05

Order B
2026-06-04 -> 2026-06-06
```

After rescheduling:

```text
Order A
2026-06-03 -> 2026-06-05

Order B
2026-06-05 -> 2026-06-07
```

---

## Running the Application

### Prerequisites

* Docker
* Docker Compose

### Start All Services

```bash
docker compose up --build
```

---

## Service URLs

### Directus

```text
http://localhost:8055
```

Default administrator:

```text
Email: admin@example.com
Password: admin123
```

### API

```text
http://localhost:3000
```

Endpoints:

```http
GET /orders
POST /orders
POST /orders/reschedule-conflicts
```

### Frontend

```text
http://localhost:3001
```

---

## API Endpoints

### Get Orders

```http
GET /orders
```

Returns all production orders.

### Create Order

```http
POST /orders
```

Creates a new production order.

### Reschedule Conflicts

```http
POST /orders/reschedule-conflicts
```

Detects overlapping planned orders and automatically reschedules them.

---

## Testing

The scheduling algorithm is covered by unit tests.

Run tests:

```bash
yarn workspace @production-orders/scheduler test
```

Covered scenarios:

* No conflicts
* Conflict detection
* Sequential rescheduling
* Duration preservation
* Non-planned orders ignored

---

## Assumptions

* Only orders with status `planned` are rescheduled.
* Production orders are processed according to creation date.
* Duration must always be preserved.
* Directus acts as the source of truth for persistence.

---

## Future Improvements

* Edit and delete production orders
* Authentication and authorization
* Swagger/OpenAPI documentation
* E2E testing
* CI/CD pipeline
* Production Docker images
* Pagination and filtering

---

## Author

Marcos Monsalve
