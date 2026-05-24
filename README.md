# 胡椒餅營運管理系統 v0.1 MVP

Pepper Bun Management System - A clean, investor-ready operations platform for tracking sales, products, and performance metrics.

## 📋 Project Overview

This is a complete MVP (Minimum Viable Product) for a pepper bun shop management system. The core goal is to establish a **data-driven foundation** that demonstrates the store's ability to scale through clear operational visibility.

**Strategic Vision**: This store is not just selling pepper buns. This store is becoming a data-driven operating company.

## 📁 Project Structure

```
pepper-ops-system/
├── apps/
│   ├── web/              # Next.js frontend (React, TypeScript, Tailwind)
│   └── api/              # NestJS backend (REST API)
├── packages/
│   ├── database/         # Prisma schema and client
│   ├── types/            # Shared TypeScript types
│   └── ui/               # Shared UI components (placeholder)
├── docker-compose.yml    # Local development environment
└── ROADMAP.md           # Feature roadmap and development timeline
```

## 🛠 Tech Stack

- **Frontend**: Next.js 14, TypeScript, Tailwind CSS, Recharts
- **Backend**: NestJS, TypeScript, Passport.js, JWT
- **Database**: PostgreSQL with Prisma ORM
- **Architecture**: Monorepo with Turbo for build optimization
- **Deployment**: Vercel (Frontend), Render/Railway (Backend), Supabase (Database)

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- npm or yarn

### Installation

1. **Clone and install dependencies**:
```bash
cd pepper-ops-system
pnpm install
```

2. **Set up environment variables**:
```bash
cp .env.example .env.local
# Edit .env.local with your database URL
```
- Make sure `DATABASE_URL` points to a running PostgreSQL instance.
- This config only tells the app where the database is; you still need to initialize the schema and seed data.

3. **Mount / prepare a local PostgreSQL database**:
- Install PostgreSQL 14+ if not already installed.
- Start the PostgreSQL service.
- Create the database and user if needed.
- In `.env.local`, set `DATABASE_URL` for your local instance, for example:
```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/pepper_ops?schema=public
```

If you prefer Docker, you can also use the local compose setup:
```bash
docker-compose up -d
```

### Windows Local PostgreSQL Setup (No Docker)

Use this path if Docker is not available on your Windows computer.

1. **Install PostgreSQL**
   - Download and install PostgreSQL from https://www.postgresql.org/download/windows/
   - During installation, remember the password you set for the default `postgres` user.
   - Keep the default port as `5432` unless you have a reason to change it.

2. **Start the PostgreSQL Windows service**
   - Open the Windows Start Menu.
   - Search for `Services` and open it.
   - Find a service named like:
```text
postgresql-x64-16
postgresql-x64-17
```
   - Right-click the service and choose `Start`.
   - If it is already running, you can leave it as-is.

3. **Create the project database with pgAdmin**
   - Open `pgAdmin` from the Windows Start Menu.
   - Connect with the password you created during installation.
   - Right-click `Databases`.
   - Choose `Create > Database`.
   - Use this database name:
```text
pepper_ops
```

4. **Alternative: create the database with SQL Shell**
   - Open `SQL Shell (psql)` from the Windows Start Menu.
   - Press Enter through the default prompts unless your install uses different values.
   - Enter your `postgres` password.
   - Run:
```sql
CREATE DATABASE pepper_ops;
```

5. **Set `.env.local`**

Create or update `.env.local` in the project root:

```env
DATABASE_URL=postgresql://postgres:YOUR_POSTGRES_PASSWORD@localhost:5432/pepper_ops?schema=public
NEXT_PUBLIC_API_URL=http://localhost:3001
PORT=3001
NODE_ENV=development
JWT_SECRET=your-secret-key-change-in-production
```

Replace `YOUR_POSTGRES_PASSWORD` with the real password you set during PostgreSQL installation.

6. **Initialize the schema and seed demo data**

From the project root, run these PowerShell commands:

```powershell
pnpm.cmd --filter @pepper-ops/database exec prisma db push
pnpm.cmd --filter @pepper-ops/database run db:seed
```

7. **Start the backend and frontend**

Open two PowerShell terminals from the project root.

Backend:
```powershell
pnpm.cmd --filter @pepper-ops/api dev
```

Frontend:
```powershell
pnpm.cmd --filter @pepper-ops/web dev
```

Open http://localhost:3000 and log in with:

```text
Email: owner@pepper.local
Password: password
```

8. **If PowerShell cannot find PostgreSQL commands**

The app does not require `psql` in PATH if you use pgAdmin. If you do want command-line access, the PostgreSQL tools are usually installed here:

```text
C:\Program Files\PostgreSQL\16\bin
C:\Program Files\PostgreSQL\17\bin
```

You can either add the matching `bin` folder to your Windows PATH or use pgAdmin instead.

4. **Initialize database**:
```bash
cd packages/database
pnpm exec prisma db push
pnpm exec prisma db seed
```
- These commands create the database schema and load demo data so the app can log in.

5. **Start development servers**:
```bash
pnpm run dev
```

This will start:
- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:3001

### Quick Demo

If you want to run the demo quickly after setup, use these exact steps:

1. Open a terminal and start the backend:
```bash
cd pepper-ops-system/apps/api
pnpm run dev
```

2. Open a second terminal and start the frontend:
```bash
cd pepper-ops-system/apps/web
pnpm run dev
```

3. Open the app in your browser:
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001

4. Log in with the demo credentials:
```text
Email: owner@pepper.local
Password: password
```

5. If port `3001` is already in use, stop the existing backend process or use a different port:
```powershell
netstat -ano | findstr :3001
taskkill /PID <PID> /F
```

6. Then refresh the browser and continue the demo.

### Demo Credentials

```
Email: owner@pepper.local
Password: password
Store: 胡椒餅旗艦店
Role: OWNER
```

## ✨ MVP Features (P0)

### ✅ Authentication & Access Control
- Email/password login with JWT tokens
- Role-based access control (Owner, Manager, Staff)
- Protected routes and API endpoints
- Session management with HttpOnly cookies

### ✅ Store Management
- Create and manage multiple stores
- Store information (name, address, phone)
- Store status (Active/Inactive)
- Foundation for future multi-store operations

### ✅ Product Management
- Create products with categories (e.g., 胡椒餅, 飲料, 套餐)
- Set retail price and estimated cost
- Track product status (Active/Inactive)
- Product search and filtering

### ✅ Order Management
- Fast order creation with product selection
- Support multiple payment methods (Cash, Line Pay, Credit Card, Other)
- Automatic total calculation
- Order history and order details view
- Order cancellation capability

### ✅ Sales Dashboard
**KPI Cards**:
- Today's Revenue
- Today's Order Count
- Average Order Value
- Month-to-Date Revenue

**Charts**:
- Daily Revenue Trend (30-day line chart)
- Product Sales Ranking (top products by quantity)
- Payment Method Distribution (pie chart)
- Hourly Sales Pattern (hourly breakdown)

**Additional**:
- Date range selector for custom analysis
- Store selector for multi-store support
- Real-time data refresh

## 📊 API Endpoints

### Authentication
```
POST   /auth/login              # Login with email/password
POST   /auth/logout             # Logout
```

### Stores
```
POST   /stores                  # Create store
GET    /stores                  # List all stores
GET    /stores/:id              # Get store details
PATCH  /stores/:id              # Update store
PATCH  /stores/:id/status       # Change store status
```

### Products
```
POST   /products/:storeId       # Create product
GET    /products/store/:storeId # List store products
GET    /products/:id            # Get product details
PATCH  /products/:id            # Update product
DELETE /products/:id            # Disable product
```

### Orders
```
POST   /orders                  # Create order
GET    /orders/store/:storeId   # List store orders
GET    /orders/:id              # Get order details
PATCH  /orders/:id/cancel       # Cancel order
```

### Dashboard
```
GET    /dashboard/summary?storeId=&from=&to=          # KPI summary
GET    /dashboard/revenue-trend?storeId=&from=&to=    # Revenue trend data
GET    /dashboard/product-ranking?storeId=&from=&to=  # Top products
GET    /dashboard/payment-methods?storeId=&from=&to=  # Payment breakdown
GET    /dashboard/hourly-sales?storeId=&from=&to=     # Hourly analysis
```

## 🗂 Database Schema

**Key Entities**:
- **User**: Staff with roles (Owner, Manager, Staff)
- **Store**: Physical store locations
- **Product**: Items sold (dishes, drinks, sets)
- **Order**: Sales transactions
- **OrderItem**: Line items with price snapshots
- **Material** (P1): Raw materials for inventory tracking
- **Employee** (P1): Staff members and shift scheduling
- **Shift** (P1): Work shifts and schedules

**Important Design Decision**: `OrderItem` stores `productNameSnapshot` and `unitPrice` to preserve historical data when product information changes.

See [packages/database/schema.prisma](packages/database/schema.prisma) for complete schema.

## 💻 Development

### Frontend Development

```bash
cd apps/web
npm run dev        # Start dev server with hot reload
npm run build      # Build for production
npm run lint       # Run ESLint
npm run test       # Run tests (when implemented)
```

### Backend Development

```bash
cd apps/api
npm run dev        # Start with file watching
npm run build      # Build for production
npm run lint       # Run ESLint
npm run test       # Run unit tests
npm run seed       # Seed demo data
```

### Database Management

```bash
cd packages/database
npx prisma migrate dev         # Create and apply migration
npx prisma db push             # Push schema changes
npx prisma db seed             # Run seed script
npx prisma studio              # Open web UI for database
```

## 🐳 Docker Development

Run the entire stack locally:

```bash
docker-compose up
```

Access:
- Frontend: http://localhost:3000
- Backend: http://localhost:3001
- PostgreSQL: localhost:5432

## 📈 Key Features Detail

### Dashboard Story

The dashboard should answer these questions:
1. How much revenue did we make today?
2. How many orders did we have today?
3. What is the average order value?
4. Which products sell the most?
5. Which payment methods are used the most?
6. How has revenue changed over time?

### Order Workflow

1. Staff selects store and creates new order
2. Add products to order (quantity, automatic price calculation)
3. Select payment method
4. Review and confirm
5. Order saved with timestamp and creator info
6. Historical data preserved even if product price changes

### Authentication Flow

1. User logs in with email/password
2. Backend validates credentials against bcrypt hash
3. JWT token issued (valid for 7 days)
4. Token stored in HttpOnly cookie
5. Protected endpoints verify JWT in Authorization header
6. Role-based access control enforced per endpoint

## 🚢 Deployment

### Vercel (Frontend)

```bash
# Push to GitHub
# Connect repo to Vercel
# Set environment: NEXT_PUBLIC_API_URL=https://api.yourdomain.com
# Auto-deploy on push
```

### Render/Railway (Backend)

```bash
# Push to GitHub
# Create service on Render/Railway
# Set environment variables:
#   DATABASE_URL=postgresql://...
#   JWT_SECRET=your-secret
#   NODE_ENV=production
# Deploy
```

### Supabase (Database)

```bash
# Create Supabase project
# Get PostgreSQL connection string
# Update DATABASE_URL in backend
# Run migrations: npx prisma migrate deploy
```

## 📋 Definition of Done for v0.1

- ✅ User authentication and role-based access
- ✅ Owner can create products
- ✅ Staff can create orders
- ✅ Dashboard shows correct revenue data
- ✅ Charts are interactive and responsive
- ✅ System supports at least one store
- ✅ Data model supports future multiple stores
- ✅ Investor-ready UI and data presentation

## 🔮 Future Phases

### P1 Features (Next)
- Inventory Management (materials, purchases, usage)
- Employee & Shift Management (staff scheduling)
- Low stock warnings

### P2 Features (Later)
- Customer membership
- Coupon system
- QR code ordering
- LINE Bot integration
- Multi-brand HQ dashboard
- Franchise management
- AI sales forecasting
- Integration with delivery platforms

## ⚠️ Known Limitations

1. No automatic inventory deduction from orders (MVP design)
2. Single-store focus in UI (multi-store architecture designed)
3. No offline capability
4. Limited reporting in v0.1
5. No payment gateway integration (manual tracking only)

## 🤝 Support

For questions or issues, please refer to [ROADMAP.md](ROADMAP.md) for development timeline and technical status.

---

**Version**: 0.1.0 MVP  
**Status**: Infrastructure Complete - Ready for Feature Implementation  
**Last Updated**: May 2026
