# Prowider — Lead Generation & Automatic Distribution System

A full-stack lead management platform built with Next.js, TypeScript, PostgreSQL and Prisma. It accepts customer service requests and automatically distributes leads among eligible service providers using mandatory-provider rules, fair rotation and monthly quotas.

## 1. Technology Stack

- **Frontend:** Next.js App Router, React, TypeScript, Tailwind CSS
- **Backend:** Next.js API Routes
- **Database:** PostgreSQL
- **ORM:** Prisma 6
- **Validation:** Zod
- **Payment security:** HMAC SHA-256 webhook signature verification

## 2. Main Features

- Public customer service request form.
- Automatic assignment to three eligible providers.
- Mandatory-provider allocation rules.
- Fair rotating provider selection.
- Monthly provider quotas.
- Duplicate request prevention.
- Provider and lead dashboard.
- Search, filters and pagination.
- Automatic dashboard refresh.
- Subscription and payment simulation.
- Signed webhook verification and duplicate-event protection.
- Batch lead generation and pending allocation retry.

## 3. Allocation Rules

| Service | Mandatory providers | Rotating providers | Total |
|---|---|---|---:|
| Service 1 | P1 | P2, P3, P4 (choose 2) | 3 |
| Service 2 | P5 | P6, P7, P8 (choose 2) | 3 |
| Service 3 | P1, P4 | P2, P3, P5, P6, P7, P8 (choose 1) | 3 |

Each provider has a monthly quota of 10 leads.

Inactive providers and providers with exhausted quotas are excluded from allocation.

If mandatory providers or sufficient rotating providers are unavailable, the lead remains pending with an allocation reason.

## 4. Database Design

Main PostgreSQL models:

- **Service:** Service categories and active status.
- **Provider:** Provider details, activity and monthly quota.
- **ProviderService:** Many-to-many provider/service relationship.
- **Lead:** Customer requests and allocation status.
- **Assignment:** Provider assignments for each lead.
- **AllocationState:** Persistent rotation index per service.
- **Subscription:** Provider subscription records.
- **Payment:** Payment status and processing information.
- **PaymentEvent:** Webhook event history and duplicate-event protection.

Important database constraints:

- Unique customer mobile + service combination.
- Unique provider assignment per lead.
- Unique provider code.
- Unique payment event ID.

## 5. Allocation and Concurrency

Lead allocation runs inside Prisma database transactions.

The allocation process:

1. Reads the lead and service rules.
2. Locks the service allocation state.
3. Locks relevant provider rows in ascending ID order.
4. Checks mandatory-provider availability.
5. Selects eligible rotating providers.
6. Checks and increments provider quotas.
7. Creates three assignments.
8. Updates the rotation index.
9. Marks the lead as assigned.

The transaction ensures that incomplete allocations are rolled back and concurrent requests cannot overspend provider quotas.

## 6. API Routes

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/request-service` | Create and allocate a lead |
| GET | `/api/dashboard` | Retrieve dashboard data |
| POST | `/api/subscribe` | Create pending subscription and payment |
| POST | `/api/webhook/payment-success` | Process signed payment events |
| POST | `/api/test-tools/payment` | Simulate payment events |
| POST | `/api/test-tools/batch-leads` | Generate 1, 10 or 20 test leads |
| POST | `/api/test-tools/retry-pending` | Retry pending allocations |

Test-tools endpoints are disabled in production.

## 7. Payment Processing

The subscription flow creates a pending subscription and payment record.

The webhook:

1. Verifies the HMAC SHA-256 signature.
2. Validates the incoming event.
3. Records the event ID.
4. Prevents duplicate processing.
5. Activates the subscription after successful payment.
6. Resets the provider quota to 10.
7. Marks failed payments without activating the subscription.

The current ₹499 payment amount is for demonstration. The application uses a simulated payment flow and is not connected to a live payment gateway.

## 8. Local Setup

Requirements: Node.js, PostgreSQL and npm.

Install dependencies:

```bash
npm install
```

Configure `.env`:

```env
DATABASE_URL="your_postgresql_connection_string"
PAYMENT_WEBHOOK_SECRET="your_random_webhook_secret"
```

Initialize the database:

```bash
npx prisma db push
npx prisma generate
```

Start development server:

```bash
npm run dev
```

Open:

- Customer form: `http://localhost:3000/request-service`
- Dashboard: `http://localhost:3000/dashboard`
- Test tools: `http://localhost:3000/test-tools`

## 9. Testing

The project has been manually tested for:

- Customer lead submission.
- Duplicate customer/service request rejection.
- Provider allocation rules.
- Provider quota enforcement.
- Concurrent batch lead generation.
- Pending allocation recovery.
- Payment success and failure.
- Duplicate webhook event handling.
- Invalid webhook signature rejection.
- Database assignment and quota integrity.

## 10. Limitations and Future Improvements

- Integrate a real payment gateway.
- Add authentication and role-based access control.
- Protect customer information and administrative endpoints.
- Add notification delivery and retry logging.
- Implement automated integration and concurrency tests.
- Configure hosted PostgreSQL and production deployment.
- Implement subscription renewal and periodic quota management.

## 11. Project Status

Core lead generation, provider allocation, quota enforcement, subscription simulation, webhook verification, batch testing and pending allocation recovery have been implemented and manually tested.

This project is intended as a practical demonstration of transactional backend development, database integrity and concurrent resource allocation.