# Getting Started Guide

This guide will help you set up and run the Pepper Bun Management System locally.

## Prerequisites Installation

### macOS
```bash
# Using Homebrew
brew install node@18
brew install postgresql@14
```

### Windows
- Download Node.js 18+ from https://nodejs.org
- Download PostgreSQL 14+ from https://www.postgresql.org/download

### Linux (Ubuntu/Debian)
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs postgresql postgresql-contrib
```

## Step 1: Clone Repository

```bash
git clone <repository-url>
cd pepper-ops-system
```

## Step 2: Install Dependencies

```bash
npm install
# This installs dependencies for all packages in the monorepo
```

## Step 3: Setup Database

### Option A: Using Local PostgreSQL

1. **Start PostgreSQL** (if not running)
```bash
# macOS
brew services start postgresql@14

# Ubuntu/Debian
sudo systemctl start postgresql

# Windows
# Use PostgreSQL installed service or pgAdmin
```

2. **Create database**:
```bash
createdb pepper_ops
```

3. **Update .env.local**:
```bash
cp .env.example .env.local
```

Edit `.env.local`:
```
DATABASE_URL=postgresql://postgres:password@localhost:5432/pepper_ops
NEXT_PUBLIC_API_URL=http://localhost:3001
JWT_SECRET=dev-secret-key-change-in-production
```

### Option B: Using Docker (Recommended for Quick Setup)

```bash
docker-compose up -d
```

This starts PostgreSQL in a container. Set DATABASE_URL to:
```
DATABASE_URL=postgresql://pepper:pepper_password@localhost:5432/pepper_ops
```

## Step 4: Initialize Database Schema

```bash
cd packages/database
npx prisma db push
cd ../..
```

## Step 5: Seed Demo Data

```bash
cd apps/api
npx ts-node seed.ts
cd ../..
```

This creates:
- Demo user: `owner@pepper.local` / `password`
- Demo store: `胡椒餅旗艦店`
- Demo products: 胡椒餅, 蔥油餅, 芋頭餅, 豆漿, 奶茶, 套餐A

## Step 6: Start Development

```bash
npm run dev
```

This starts both frontend and backend:
- Frontend: http://localhost:3000 → Redirects to login
- Backend: http://localhost:3001/api

## Step 7: Login

1. Open http://localhost:3000
2. You'll be redirected to `/login`
3. Enter credentials:
   - Email: `owner@pepper.local`
   - Password: `password`
4. You'll be redirected to dashboard

## Troubleshooting

### "Database connection failed"

**Check PostgreSQL is running**:
```bash
# macOS
brew services list

# Ubuntu/Debian
sudo systemctl status postgresql

# Windows
# Check Services or pgAdmin
```

**Check DATABASE_URL format**:
```
postgresql://[user]:[password]@[host]:[port]/[database]
```

### "Port 3000 or 3001 already in use"

```bash
# Find and kill process using port
# macOS/Linux
lsof -i :3000
kill -9 <PID>

# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### "Module not found" errors

```bash
# Clear node_modules and reinstall
rm -rf node_modules
npm install
```

### Prisma client not found

```bash
cd packages/database
npx prisma generate
cd ../..
```

## Development Workflow

### Making Database Changes

1. Update schema in [packages/database/schema.prisma](../packages/database/schema.prisma)
2. Create migration:
   ```bash
   cd packages/database
   npx prisma migrate dev --name your_migration_name
   ```
3. Schema is automatically applied

### Backend Development

Edit files in `apps/api/src/` - changes auto-reload with `npm run dev`

### Frontend Development

Edit files in `apps/web/src/` - changes auto-reload with Next.js HMR

## Running Individual Apps

```bash
# Frontend only
cd apps/web
npm run dev

# Backend only
cd apps/api
npm run dev

# Database operations only
cd packages/database
npx prisma db push
```

## Creating a New Admin User

```bash
cd apps/api
npx prisma studio
```

Then manually:
1. Open Prisma Studio at http://localhost:5555
2. Go to `User` table
3. Click "Create"
4. Fill in email, name, role
5. Use an online bcrypt tool to hash password
6. Paste hashed password into passwordHash field

Or use a script:
```bash
cd apps/api
# Create a script file with bcrypt hash generation
npx ts-node -e "
import * as bcrypt from 'bcrypt';
import { PrismaClient } from '@prisma/client';

async function main() {
  const prisma = new PrismaClient();
  const hash = await bcrypt.hash('your_password', 10);
  const user = await prisma.user.create({
    data: {
      email: 'newuser@pepper.local',
      name: 'New User',
      passwordHash: hash,
      role: 'MANAGER',
    },
  });
  console.log('User created:', user);
}

main();
"
```

## Next Steps

1. Read [ROADMAP.md](../ROADMAP.md) for development timeline
2. Check [README.md](../README.md) for feature documentation
3. Review [packages/database/schema.prisma](../packages/database/schema.prisma) for database structure
4. Check API documentation in [README.md](../README.md) for endpoint details

## Support

If you encounter issues:

1. Check this guide first
2. Review error logs in terminal
3. Check browser DevTools (F12) for frontend errors
4. Use `npx prisma studio` to inspect database state
5. Check [ROADMAP.md](../ROADMAP.md) for known issues

## Docker Development

**Start entire stack**:
```bash
docker-compose up
```

**Stop stack**:
```bash
docker-compose down
```

**View logs**:
```bash
docker-compose logs -f api
docker-compose logs -f web
docker-compose logs -f postgres
```

**Rebuild containers**:
```bash
docker-compose down
docker-compose build
docker-compose up
```

---

Happy coding! 🎉
