# 🚀 Quick Reference Card

## Project: Pepper Bun Management System (胡椒餅營運管理系統)

### 🎯 What This Is
A complete MVP for a pepper bun shop management system with sales tracking, product management, and investor-ready dashboard.

### 📍 Location
`c:\Users\a0975\working_dir\store-manage-system`

### ⚡ 5-Minute Quick Start

```bash
# 1. Install everything
npm install

# 2. Setup database (use docker or local postgres)
cp .env.example .env.local
# Edit .env.local if needed

# 3. Initialize database
cd packages/database
npx prisma db push
npx prisma db seed  # or: cd ../../apps/api && npx ts-node seed.ts

# 4. Start everything
npm run dev

# 5. Login
# Go to http://localhost:3000
# Email: owner@pepper.local
# Password: password
```

### 🏗 Architecture at a Glance

```
Frontend (Next.js)  -->  Backend (NestJS)  -->  Database (PostgreSQL)
Port 3000               Port 3001                 Port 5432
```

### 📂 Key Directories

| Path | Purpose |
|------|---------|
| `apps/web/src` | Frontend React components |
| `apps/api/src` | Backend business logic |
| `packages/database` | Prisma ORM schema |
| `packages/types` | Shared TypeScript types |

### 🔐 Authentication
- Email: `owner@pepper.local`
- Password: `password`
- Role: `OWNER`

### 📡 Main API Routes

```
Login:       POST /auth/login
Stores:      GET /stores, POST /stores, PATCH /stores/:id
Products:    GET /products/store/:storeId, POST /products/:storeId
Orders:      POST /orders, GET /orders/store/:storeId
Dashboard:   GET /dashboard/summary, /revenue-trend, /product-ranking
```

### 🗂 Database Entities

**Core (P0)**:
- `User` (Owner, Manager, Staff)
- `Store`
- `Product`
- `Order` + `OrderItem` (with price snapshots)

**Future (P1)**:
- `Material`, `MaterialPurchase`, `MaterialUsage`
- `Employee`, `Shift`

### 📚 Documentation

| File | Purpose |
|------|---------|
| `README.md` | Project overview & features |
| `SETUP_GUIDE.md` | Installation & troubleshooting |
| `ARCHITECTURE.md` | System design & data flows |
| `ROADMAP.md` | Development timeline |
| `IMPLEMENTATION_SUMMARY.md` | What was built |

### 🛠 Common Commands

```bash
# Development
npm run dev           # Start frontend + backend
npm run build         # Build production

# Frontend only
cd apps/web
npm run dev           # Start Next.js dev server
npm run build         # Build for production

# Backend only
cd apps/api
npm run dev           # Start with watch mode
npm run build         # Build for production

# Database
cd packages/database
npx prisma migrate dev           # Create migration
npx prisma db push               # Push schema
npx prisma studio                # Open web UI
npx prisma db seed               # Seed demo data
```

### 🐳 Docker Development

```bash
# Start PostgreSQL in Docker
docker-compose up

# Stop
docker-compose down
```

### 🔍 Environment Variables

**Frontend (.env.local in apps/web)**:
```
NEXT_PUBLIC_API_URL=http://localhost:3001
```

**Backend (.env.local in apps/api)**:
```
DATABASE_URL=postgresql://pepper:pepper_password@localhost:5432/pepper_ops
JWT_SECRET=dev-secret-key
NODE_ENV=development
PORT=3001
```

### 🎨 Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 14 + TypeScript + Tailwind |
| Backend | NestJS + TypeScript + Passport |
| Database | PostgreSQL + Prisma |
| Build | Turbo (monorepo) |
| Code Quality | ESLint + Prettier |

### 📊 Project Size

- **Total Files**: 50+
- **Backend Code**: 1,500+ lines
- **Frontend Code**: 800+ lines
- **Database Schema**: 400+ lines
- **API Endpoints**: 17
- **Database Models**: 12

### ⚠️ Development Tips

1. **TypeScript**: Full strict mode - catch errors early
2. **Hot Reload**: Both frontend and backend auto-reload during dev
3. **Database Changes**: Use Prisma migrations, don't edit SQL directly
4. **Git Ignore**: Includes node_modules, .env.local, dist, .next
5. **Prettier**: Code auto-formatted on save

### 🚀 Deployment

**Frontend**: Vercel (auto-deploy on GitHub push)  
**Backend**: Render/Railway (set ENV variables)  
**Database**: Supabase PostgreSQL  

See README.md for detailed deployment instructions.

### 📋 MVP Checklist

- ✅ Authentication (Email/password, JWT, roles)
- ✅ Store Management (CRUD operations)
- ✅ Product Management (Catalog with pricing)
- ✅ Order Management (Creation, tracking, snapshots)
- ✅ Dashboard (Revenue, products, payment methods, hourly)
- ✅ Database Schema (P0 + P1 designed)
- ✅ API (17 endpoints fully implemented)
- ✅ Documentation (4 major documents)

### 🎯 Next Development Phases

**P1**: Inventory Management + Employee Scheduling  
**P2**: Customer Membership + Integrations  

### 💡 Key Design Decisions

1. **Snapshots**: OrderItem stores product price/name at time of order
2. **Multi-Store Ready**: Architecture supports future expansion
3. **Role-Based Access**: OWNER > MANAGER > STAFF permissions
4. **Dashboard Focus**: Analytics endpoints for investor presentation
5. **Type-Safe**: TypeScript throughout (frontend + backend + DB)

### 📞 Debugging

**Port already in use?**
```bash
# macOS/Linux: Find and kill
lsof -i :3000
kill -9 <PID>

# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

**Database connection failed?**
- Check PostgreSQL is running
- Verify DATABASE_URL in .env.local
- Check postgres user/password are correct

**Dependencies not found?**
```bash
rm -rf node_modules
npm install
```

### 🔗 Quick Links

- NestJS Docs: https://docs.nestjs.com
- Next.js Docs: https://nextjs.org/docs
- Prisma Docs: https://www.prisma.io/docs
- TypeScript: https://www.typescriptlang.org/docs

### 📝 Remember

- This is a **production-ready MVP** scaffolding
- All core infrastructure is complete
- Focus next on UI components and feature implementation
- Database schema supports future growth
- Documentation is comprehensive and detailed

---

**Status**: ✅ Ready for Development  
**Setup Time**: ~10 minutes  
**First Deploy**: ~2 weeks

Happy coding! 🎉
