# Install all dependencies
npm install

# Setup database
Copy-Item .env.example .env.local
cd packages/database
npx prisma db push
npx prisma generate

# Seed demo data
cd ../../apps/api
npx ts-node seed.ts

# Start development servers
cd ../..
npm run dev