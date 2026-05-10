import { NestFactory } from '@nestjs/core'
import { AppModule } from './src/app.module'
// eslint-disable-next-line @typescript-eslint/no-var-requires
const bcrypt = require('bcryptjs')
import { PrismaService } from './src/common/prisma/prisma.service'

async function main() {
  const app = await NestFactory.createApplicationContext(AppModule)
  const prisma = app.get(PrismaService)

  const hashedPassword = await bcrypt.hash('password', 10)

  const user = await prisma.user.upsert({
    where: { email: 'owner@pepper.local' },
    update: {
      name: 'Owner',
      passwordHash: hashedPassword,
      role: 'OWNER',
    },
    create: {
      email: 'owner@pepper.local',
      name: 'Owner',
      passwordHash: hashedPassword,
      role: 'OWNER',
    },
  })

  const store = await prisma.store.upsert({
    where: { id: 'store-1' },
    update: {},
    create: {
      id: 'store-1',
      name: '?⊥?擗??血?',
      address: '?啣?撣縑蝢拙?',
      phone: '02-1234-5678',
      status: 'ACTIVE',
    },
  })

  await prisma.user.update({
    where: { id: user.id },
    data: { storeId: store.id },
  })

  const products = [
    { id: 'product-pepper-basic', name: '鞊祈????⊥?擗?', category: '?⊥?擗?', price: 60 },
    { id: 'product-pepper-premium', name: '?????⊥?擗?', category: '?⊥?擗?', price: 70 },
    { id: 'product-pepper-cheese', name: '瘜∟?鞊祈?', category: '?⊥?擗?', price: 70 },
    { id: 'product-pepper-spicy', name: '韏瑕鞊祈?', category: '?⊥?擗?', price: 80 },
    { id: 'product-pepper-spicy-premium', name: '韏瑕??', category: '?⊥?擗?', price: 80 },
  ]

  const seededProducts = []
  for (const product of products) {
    const seededProduct = await prisma.product.upsert({
      where: { id: product.id },
      update: {
        name: product.name,
        category: product.category,
        price: product.price,
        status: 'ACTIVE',
      },
      create: {
        id: product.id,
        storeId: store.id,
        name: product.name,
        category: product.category,
        price: product.price,
        status: 'ACTIVE',
      },
    })
    seededProducts.push(seededProduct)
  }

  const demoOrders = [
    {
      id: 'demo-order-today-1',
      daysAgo: 0,
      hour: 10,
      paymentMethod: 'CASH',
      items: [
        { product: seededProducts[0], quantity: 8 },
        { product: seededProducts[2], quantity: 3 },
      ],
    },
    {
      id: 'demo-order-today-2',
      daysAgo: 0,
      hour: 14,
      paymentMethod: 'LINE_PAY',
      items: [
        { product: seededProducts[1], quantity: 6 },
        { product: seededProducts[4], quantity: 2 },
      ],
    },
    {
      id: 'demo-order-yesterday-1',
      daysAgo: 1,
      hour: 12,
      paymentMethod: 'CREDIT_CARD',
      items: [
        { product: seededProducts[2], quantity: 5 },
        { product: seededProducts[3], quantity: 4 },
      ],
    },
    {
      id: 'demo-order-week-1',
      daysAgo: 6,
      hour: 18,
      paymentMethod: 'LINE_PAY',
      items: [
        { product: seededProducts[0], quantity: 10 },
        { product: seededProducts[1], quantity: 4 },
      ],
    },
  ]

  for (const order of demoOrders) {
    const createdAt = new Date()
    createdAt.setDate(createdAt.getDate() - order.daysAgo)
    createdAt.setHours(order.hour, 0, 0, 0)

    const items = order.items.map((item) => ({
      productId: item.product.id,
      productNameSnapshot: item.product.name,
      quantity: item.quantity,
      unitPrice: item.product.price,
      subtotal: item.product.price * item.quantity,
    }))

    await prisma.order.upsert({
      where: { id: order.id },
      update: {},
      create: {
        id: order.id,
        storeId: store.id,
        orderNumber: order.id.toUpperCase(),
        totalAmount: items.reduce((sum, item) => sum + item.subtotal, 0),
        paymentMethod: order.paymentMethod as any,
        createdById: user.id,
        createdAt,
        items: {
          createMany: {
            data: items,
          },
        },
      },
    })
  }

  const expenses = [
    { id: 'expense-charcoal-week', category: 'CHARCOAL', amount: 1200, daysAgo: 2, description: 'Charcoal purchase' },
    { id: 'expense-flour-week', category: 'FLOUR', amount: 1800, daysAgo: 3, description: 'Flour restock' },
    { id: 'expense-meat-week', category: 'MEAT', amount: 2600, daysAgo: 1, description: 'Meat ingredient cost' },
    { id: 'expense-utilities-month', category: 'UTILITIES', amount: 2200, daysAgo: 7, description: 'Utilities estimate' },
    { id: 'expense-labor-week', category: 'LABOR', amount: 4800, daysAgo: 0, description: 'Labor estimate' },
  ]

  for (const expense of expenses) {
    const expenseDate = new Date()
    expenseDate.setDate(expenseDate.getDate() - expense.daysAgo)
    expenseDate.setHours(9, 0, 0, 0)

    await prisma.expense.upsert({
      where: { id: expense.id },
      update: {
        category: expense.category as any,
        amount: expense.amount,
        description: expense.description,
        expenseDate,
      },
      create: {
        id: expense.id,
        storeId: store.id,
        category: expense.category as any,
        amount: expense.amount,
        description: expense.description,
        expenseDate,
        createdById: user.id,
      },
    })
  }

  await prisma.posImport.upsert({
    where: { id: 'pos-import-placeholder-1' },
    update: {},
    create: {
      id: 'pos-import-placeholder-1',
      storeId: store.id,
      fileName: 'reserved-pos-upload.csv',
      fileType: 'text/csv',
      importStatus: 'UPLOADED',
      uploadedById: user.id,
    },
  })

  console.log('Seed data created successfully')
  console.log('Demo user: owner@pepper.local / password')
  console.log('Demo store: ?⊥?擗??血?')

  await app.close()
}

main()
