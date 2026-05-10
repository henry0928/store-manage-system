# System Architecture

## High-Level Overview

```
┌─────────────────┐
│   Next.js WEB   │  (Frontend)
│   Port 3000     │  React + TypeScript + Tailwind
└────────┬────────┘
         │ HTTP/HTTPS
         │
┌────────▼────────┐
│   NestJS API    │  (Backend)
│   Port 3001     │  REST API + JWT Auth
└────────┬────────┘
         │ SQL
         │
┌────────▼────────┐
│  PostgreSQL DB  │  (Database)
│   Port 5432     │  Prisma ORM
└─────────────────┘
```

## Monorepo Structure

```
pepper-ops-system/
├── apps/
│   ├── web/
│   │   ├── src/
│   │   │   ├── app/              # Next.js 13+ app directory
│   │   │   │   ├── layout.tsx    # Root layout
│   │   │   │   ├── page.tsx      # Home (redirect)
│   │   │   │   ├── login/
│   │   │   │   └── dashboard/
│   │   │   ├── context/          # React contexts
│   │   │   └── components/       # Reusable components
│   │   ├── next.config.js
│   │   ├── tailwind.config.js
│   │   └── package.json
│   │
│   └── api/
│       ├── src/
│       │   ├── main.ts           # Bootstrap
│       │   ├── app.module.ts     # Root module
│       │   ├── common/           # Shared utilities
│       │   │   └── prisma/       # Database service
│       │   └── modules/          # Feature modules
│       │       ├── auth/         # Authentication
│       │       ├── users/        # User management
│       │       ├── stores/       # Store management
│       │       ├── products/     # Product catalog
│       │       ├── orders/       # Order management
│       │       └── dashboard/    # Analytics & reporting
│       ├── seed.ts               # Database seeding
│       ├── tsconfig.json
│       └── package.json
│
├── packages/
│   ├── database/
│   │   ├── schema.prisma         # Prisma data model
│   │   ├── package.json
│   │   └── index.ts              # Type exports
│   │
│   ├── types/
│   │   ├── index.ts              # Shared TypeScript types
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   └── ui/
│       ├── src/
│       │   └── components/       # Reusable UI components
│       └── package.json
│
├── package.json                  # Root monorepo config
├── turbo.json                    # Turbo build config
├── docker-compose.yml            # Local development environment
├── .env.example                  # Environment template
└── README.md                     # Project overview
```

## Module Architecture

### Frontend (Next.js)

```
Layout & Routing
├── App Layout (Root Provider)
│   └── Auth Context Provider
│       └── Routes
│           ├── /login           (Public)
│           └── /dashboard       (Protected)
│               ├── ProtectedRoute wrapper
│               └── Page logic

Component Hierarchy
├── Layout
├── ProtectedRoute
├── Dashboard
│   ├── KPI Cards
│   ├── Charts
│   │   ├── Revenue Trend
│   │   ├── Product Ranking
│   │   ├── Payment Methods
│   │   └── Hourly Sales
│   └── Date/Store Selector

Services
├── Auth Service
│   ├── Login
│   ├── Logout
│   └── Token management
├── API Client
│   ├── Stores API
│   ├── Products API
│   ├── Orders API
│   └── Dashboard API
└── Context
    └── AuthContext
```

### Backend (NestJS)

```
Module Structure
├── AuthModule
│   ├── AuthController
│   ├── AuthService
│   ├── LocalStrategy (username/password)
│   ├── JwtStrategy (token validation)
│   └── Guards (LocalAuthGuard, JwtAuthGuard)
│
├── UsersModule
│   ├── UsersService
│   └── Database queries
│
├── StoresModule
│   ├── StoresController
│   ├── StoresService
│   └── Prisma integration
│
├── ProductsModule
│   ├── ProductsController
│   ├── ProductsService
│   └── Business logic
│
├── OrdersModule
│   ├── OrdersController
│   ├── OrdersService
│   └── Order processing
│
├── DashboardModule
│   ├── DashboardController
│   ├── DashboardService
│   └── Analytics queries
│
└── PrismaModule
    └── PrismaService (Database singleton)

Request Flow
Request → Route → Controller → Service → Prisma → Database
  ↓
Guard (JWT verification)
  ↓
Process & Business Logic
  ↓
Response ← Service ← Database
```

## Database Schema

### Core Entities

```
User
├── id (PK)
├── email (UNIQUE)
├── passwordHash
├── name
├── role (OWNER | MANAGER | STAFF)
├── storeId (FK) ← Store
├── orders[] (Relation) ← Order
└── timestamps (createdAt, updatedAt)

Store
├── id (PK)
├── name
├── address
├── phone
├── status (ACTIVE | INACTIVE)
├── users[] (Relation) ← User
├── products[] (Relation) ← Product
├── orders[] (Relation) ← Order
└── timestamps

Product
├── id (PK)
├── storeId (FK) ← Store
├── name
├── category
├── price
├── estimatedCost
├── status (ACTIVE | INACTIVE)
├── orderItems[] (Relation) ← OrderItem
└── timestamps

Order
├── id (PK)
├── storeId (FK) ← Store
├── orderNumber (UNIQUE)
├── totalAmount
├── paymentMethod (CASH | LINE_PAY | CREDIT_CARD | OTHER)
├── status (COMPLETED | CANCELLED)
├── createdById (FK) ← User
├── items[] (Relation) ← OrderItem
├── timestamps
└── indexes (storeId, createdById, createdAt)

OrderItem
├── id (PK)
├── orderId (FK) ← Order
├── productId (FK) ← Product
├── productNameSnapshot (Text snapshot)
├── quantity
├── unitPrice (Snapshot)
├── subtotal
└── indexes (orderId, productId)
```

### P1 Entities

```
Material, MaterialPurchase, MaterialUsage
Employee, Shift
```

## Authentication Flow

```
User Login
├── POST /auth/login
│   ├── Body: { email, password }
│   └── LocalAuthGuard (Passport Local)
│       ├── Validate email exists
│       ├── Compare bcrypt password hash
│       └── Return user object
│
└── AuthService.login()
    ├── Create JWT payload
    ├── Sign with JWT secret
    └── Return { access_token, user }

Protected Route Access
├── Request with Authorization: Bearer <token>
└── JwtAuthGuard
    ├── Extract token from header
    ├── Verify signature with secret
    └── Attach user to request
        └── Controller can access req.user
```

## API Layer Design

### Request/Response Pattern

```
Client
  ↓
POST /orders
{
  "storeId": "store-1",
  "paymentMethod": "CASH",
  "items": [
    { "productId": "prod-1", "quantity": 2 }
  ]
}
  ↓
OrdersController.create()
  ├── Validate request (DTO)
  ├── Extract user from JWT
  └── Call OrdersService
        ↓
OrdersService.create()
  ├── Fetch product details
  ├── Calculate subtotals
  ├── Call Prisma to save order
  └── Return formatted OrderDto
        ↓
Controller formats response
  └── HTTP 200
{
  "id": "order-1",
  "orderNumber": "ORD-timestamp-random",
  "totalAmount": 8000,
  "status": "COMPLETED",
  "items": [
    {
      "productNameSnapshot": "胡椒餅",
      "quantity": 2,
      "unitPrice": 4000,
      "subtotal": 8000
    }
  ]
}
```

## Data Flow Examples

### Order Creation Flow

```
1. User fills order form
   - Select store
   - Add products
   - Choose payment method
   
2. Form validation on client
   - Check required fields
   - Validate quantities
   
3. API Request
   - POST /orders with JWT token
   - Include product selections
   
4. Backend Processing
   - Verify user permissions
   - Load product details
   - Calculate totals with snapshots
   - Save to database
   
5. Response
   - Return order with items
   - Update local cache on client
   
6. UI Update
   - Show success message
   - Redirect to order details
   - Refresh orders list
```

### Dashboard Data Flow

```
1. User navigates to dashboard
   - Select date range
   - Select store
   
2. Client fetches data
   - GET /dashboard/summary?storeId=&from=&to=
   - GET /dashboard/revenue-trend?storeId=&from=&to=
   - GET /dashboard/product-ranking?storeId=&from=&to=
   - (Parallel requests)
   
3. Backend aggregation
   - Query orders in date range
   - Filter by store
   - Group and aggregate data
   - Calculate metrics
   
4. Response
   - Return aggregated data
   - Format for charts
   
5. Client rendering
   - Update KPI cards
   - Render charts with Recharts
   - Display data visualizations
```

## Security Considerations

### Authentication
- ✅ Passwords hashed with bcrypt
- ✅ JWT tokens with expiration (7 days)
- ✅ HttpOnly cookies for sensitive tokens
- ✅ CORS configured for frontend origin

### Authorization
- ✅ Role-based access control (RBAC)
- ✅ Protected endpoints with JwtAuthGuard
- ✅ Store-level filtering (user sees only their store)

### Data Protection
- ✅ OrderItem snapshots prevent data inconsistency
- ✅ Password hashing before storage
- ✅ SQL injection prevention (Prisma)

### Todo for Production
- [ ] Add rate limiting
- [ ] Add request validation
- [ ] Add audit logging
- [ ] Implement 2FA
- [ ] Add request signing
- [ ] Encrypt sensitive fields
- [ ] Add WAF rules

## Performance Considerations

### Database
- Indexes on: storeId, createdById, createdAt
- Query optimization for dashboard aggregations
- Connection pooling (Prisma handles)

### Frontend
- Code splitting with Next.js
- Image optimization
- CSS minimization

### Backend
- Service layer caching (future)
- Database query optimization
- API response compression

## Deployment Architecture

### Local Development
```
Docker Compose
├── PostgreSQL container
├── NestJS API container
└── Next.js web container (local dev server)
```

### Production
```
Vercel (Frontend)
├── Auto-deploy on push
├── CDN globally
└── Serverless functions

Render/Railway (Backend)
├── Always-on dyno
├── Auto-scaling
└── Environment variables

Supabase PostgreSQL (Database)
├── Managed service
├── Automated backups
└── Connection pooling
```

## Error Handling

### Client-Side
- Form validation before submit
- Error boundaries for React
- User-friendly error messages
- Toast notifications

### Server-Side
- Exception filters for NestJS
- Validation pipes for DTOs
- HTTP status codes (200, 400, 401, 403, 500)
- Logging and error tracking

---

Last Updated: May 2026
