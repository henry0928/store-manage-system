# Pepper Ops System — v0.1 Base Spec

## 1. Product Vision

The system starts as a pepper bun store operation management platform and should eventually evolve into a multi-store, multi-brand operating platform for an entertainment holding company.

Long-term structure:

```txt
Company
 └── Brand
      └── Store
           ├── Product
           ├── Order
           ├── Inventory
           ├── Employee
           └── Dashboard
```

The first stage focuses on:

```txt
Single-store operation management
Revenue visibility
Operational data collection
Business visualization
```

---

## 2. Core Product Principles

### Principle 1 — Data First

The system is fundamentally a business operation data platform.

Every feature should support:

```txt
Revenue
Cost
Operational efficiency
Business decision making
```

### Principle 2 — Expandability

The system must support:

```txt
Multi-store
Multi-brand
Role-based access
Future integrations
```

without requiring a full architectural rewrite.

### Principle 3 — MVP First

The first version should prioritize:

```txt
Correctness
Usability
Operational visibility
```

rather than advanced automation.

---

## 3. Recommended Tech Stack

### Frontend

```txt
Next.js
TypeScript
Tailwind CSS
shadcn/ui
Recharts
```

### Backend

```txt
NestJS
TypeScript
REST API
```

### Database

```txt
PostgreSQL
Prisma ORM
```

### Deployment

```txt
Frontend: Vercel
Backend: Render / Railway
Database: Supabase PostgreSQL
```

---

## 4. Architecture

Use a monorepo structure:

```txt
pepper-ops-system/
├── apps/
│   ├── web/
│   └── api/
├── packages/
│   ├── database/
│   ├── types/
│   └── ui/
├── docker-compose.yml
└── README.md
```

Backend architecture:

```txt
Modular Monolith
```

Do not start with microservices.

The backend should remain a single deployable service while maintaining internal modular separation.

---

## 5. Core Backend Modules

Required core modules:

```txt
AuthModule
UserModule
StoreModule
ProductModule
OrderModule
DashboardModule
```

Future modules:

```txt
InventoryModule
EmployeeModule
PosImportModule
ExpenseModule
BrandModule
CompanyModule
```

---

## 6. User Roles

### OWNER

Can:

```txt
Access all stores
View financial data
Manage products
Manage users
View dashboard
Manage expenses
```

### MANAGER

Can:

```txt
Access assigned store
Manage orders
View store dashboard
Manage inventory
```

### STAFF

Can:

```txt
Create orders
View assigned shifts
Limited operational access
```

---

## 7. Core MVP Features

### P0 Features

```txt
Authentication
Store Management
Product Management
Order Management
Dashboard Summary
```

### P1 Features

```txt
Inventory Management
Employee Management
Shift Management
Expense Tracking
```

### P2 Features

```txt
Membership System
Loyalty Points
Coupon System
Food Delivery Integration
LINE Integration
AI Forecasting
Franchise Management
```

---

## 8. Core Database Design

Core entities:

```txt
User
Store
Product
Order
OrderItem
```

Future entities:

```txt
Expense
Material
Inventory
Employee
Shift
PosImport
Brand
Company
```

---

## 9. Dashboard Philosophy

Dashboard should:

```txt
Show operational clarity
Support business decisions
Be investor-readable
Provide summary-first visualization
```

The dashboard is not only an internal admin panel. It is also a business performance presentation layer.

---

## 10. Development Workflow

Recommended workflow:

```txt
Business discussion
    ↓
Spec generation
    ↓
Incremental spec update
    ↓
Codex implementation
    ↓
Testing and operation
    ↓
New feature discussion
```

---

## 11. Spec Management Strategy

Use:

```txt
Base Spec + Incremental Spec
```

Do not rewrite the entire spec every iteration.

Recommended structure:

```txt
/specs
  /base
  /incremental
  /adr
```

Example:

```txt
/specs/base/v0.1-base-spec.md

/specs/incremental/
  v0.1.1-dashboard-expense-pos-import-reservation.md
  v0.1.2-pos-import-parser.md
  v0.1.3-inventory.md

/specs/adr/
  adr-001-modular-monolith.md
  adr-002-summary-first-dashboard.md
```
