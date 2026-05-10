# Install all dependencies
npm install

# Setup database
cp .env.example .env.local
cd packages/database
npx prisma db push
npx prisma generate

# Seed demo data
cd ../../apps/api
npx ts-node seed.ts

# Start development servers
npm run dev