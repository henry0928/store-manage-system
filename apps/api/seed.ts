import { NestFactory } from '@nestjs/core'
import { AppModule } from './src/app.module'
// eslint-disable-next-line @typescript-eslint/no-var-requires
const bcrypt = require('bcryptjs')
import { PrismaService } from './src/common/prisma/prisma.service'

const STORE_ID = 'store-1'

const products = [
  {
    id: 'product-pork-pepper-bun',
    name: '\u8c6c\u8089\u53e3\u5473\u80e1\u6912\u9905',
    category: '\u80e1\u6912\u9905',
    price: 60,
    weight: 34,
  },
  {
    id: 'product-beef-pepper-bun',
    name: '\u725b\u8089\u53e3\u5473\u80e1\u6912\u9905',
    category: '\u80e1\u6912\u9905',
    price: 70,
    weight: 24,
  },
  {
    id: 'product-kimchi-pork-pepper-bun',
    name: '\u6ce1\u83dc\u8c6c\u8089\u53e3\u5473\u80e1\u6912\u9905',
    category: '\u80e1\u6912\u9905',
    price: 70,
    weight: 16,
  },
  {
    id: 'product-cheese-pork-pepper-bun',
    name: '\u8d77\u53f8\u8c6c\u8089\u53e3\u5473\u80e1\u6912\u9905',
    category: '\u80e1\u6912\u9905',
    price: 80,
    weight: 15,
  },
  {
    id: 'product-cheese-beef-pepper-bun',
    name: '\u8d77\u53f8\u725b\u8089\u53e3\u5473\u80e1\u6912\u9905',
    category: '\u80e1\u6912\u9905',
    price: 80,
    weight: 11,
  },
]

function seededNumber(seed: number) {
  const value = Math.sin(seed) * 10000
  return value - Math.floor(value)
}

function pickProduct(seed: number) {
  const target = seededNumber(seed) * 100
  let cursor = 0
  for (const product of products) {
    cursor += product.weight
    if (target <= cursor) return product
  }
  return products[0]
}

function formatDateKey(date: Date) {
  return date.toISOString().split('T')[0]
}

async function main() {
  const app = await NestFactory.createApplicationContext(AppModule)
  const prisma = app.get(PrismaService)

  const hashedPassword = await bcrypt.hash('password', 10)

  const user = await prisma.user.upsert({
    where: { email: 'owner@pepper.local' },
    update: {
      name: '\u5e97\u4e3b',
      passwordHash: hashedPassword,
      role: 'OWNER',
    },
    create: {
      email: 'owner@pepper.local',
      name: '\u5e97\u4e3b',
      passwordHash: hashedPassword,
      role: 'OWNER',
    },
  })

  const store = await prisma.store.upsert({
    where: { id: STORE_ID },
    update: {
      name: '\u80e1\u6912\u9905\u65d7\u8266\u5e97',
      address: '\u53f0\u5317\u5e02\u4e2d\u6b63\u5340\u793a\u7bc4\u8def 100 \u865f',
      phone: '02-1234-5678',
      status: 'ACTIVE',
    },
    create: {
      id: STORE_ID,
      name: '\u80e1\u6912\u9905\u65d7\u8266\u5e97',
      address: '\u53f0\u5317\u5e02\u4e2d\u6b63\u5340\u793a\u7bc4\u8def 100 \u865f',
      phone: '02-1234-5678',
      status: 'ACTIVE',
    },
  })

  await prisma.user.update({
    where: { id: user.id },
    data: { storeId: store.id },
  })

  await prisma.product.updateMany({
    where: {
      storeId: store.id,
      id: { notIn: products.map((product) => product.id) },
    },
    data: { status: 'INACTIVE' },
  })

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

  await prisma.order.deleteMany({
    where: {
      storeId: store.id,
      orderNumber: { startsWith: 'DEMO-' },
    },
  })

  const paymentMethods = ['CASH', 'LINE_PAY', 'CREDIT_CARD', 'OTHER']
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  for (let daysAgo = 29; daysAgo >= 0; daysAgo--) {
    const day = new Date(today)
    day.setDate(today.getDate() - daysAgo)
    const dayOfWeek = day.getDay()
    const isWeekendSales = dayOfWeek === 5 || dayOfWeek === 6 || dayOfWeek === 0
    const seedBase = daysAgo + 11
    const orderCount =
      (isWeekendSales ? 9 : 4) + Math.floor(seededNumber(seedBase) * (isWeekendSales ? 5 : 3))

    for (let orderIndex = 0; orderIndex < orderCount; orderIndex++) {
      const orderSeed = seedBase * 100 + orderIndex
      const createdAt = new Date(day)
      createdAt.setHours(16 + Math.floor(seededNumber(orderSeed) * 8), Math.floor(seededNumber(orderSeed + 1) * 60), 0, 0)

      const lineCount = 1 + Math.floor(seededNumber(orderSeed + 2) * (isWeekendSales ? 4 : 3))
      const itemMap: Map<string, { product: (typeof products)[number]; quantity: number }> = new Map()

      for (let lineIndex = 0; lineIndex < lineCount; lineIndex++) {
        const product = pickProduct(orderSeed + 10 + lineIndex)
        const quantity =
          1 + Math.floor(seededNumber(orderSeed + 20 + lineIndex) * (isWeekendSales ? 5 : 3))
        const current = itemMap.get(product.id)
        itemMap.set(product.id, {
          product,
          quantity: (current?.quantity || 0) + quantity,
        })
      }

      const items = Array.from(itemMap.values()).map((item) => ({
        productId: item.product.id,
        productNameSnapshot: item.product.name,
        quantity: item.quantity,
        unitPrice: item.product.price,
        subtotal: item.product.price * item.quantity,
      }))

      const orderId = `demo-order-${formatDateKey(day)}-${orderIndex + 1}`
      await prisma.order.create({
        data: {
          id: orderId,
          storeId: store.id,
          orderNumber: `DEMO-${formatDateKey(day)}-${String(orderIndex + 1).padStart(2, '0')}`,
          totalAmount: items.reduce((sum, item) => sum + item.subtotal, 0),
          paymentMethod: paymentMethods[Math.floor(seededNumber(orderSeed + 30) * paymentMethods.length)] as any,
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
  }

  await prisma.expense.deleteMany({
    where: {
      storeId: store.id,
      OR: [
        { id: { startsWith: 'demo-expense-' } },
        {
          id: {
            in: [
              'expense-charcoal-week',
              'expense-flour-week',
              'expense-meat-week',
              'expense-utilities-month',
              'expense-labor-week',
            ],
          },
        },
      ],
    },
  })

  const expenseTemplates = [
    { suffix: 'rent', category: 'RENT', amount: 32000, daysAgo: 28, description: '\u6708\u79df' },
    { suffix: 'utilities', category: 'UTILITIES', amount: 6800, daysAgo: 24, description: '\u6c34\u96fb\u74e6\u65af' },
    { suffix: 'labor-1', category: 'LABOR', amount: 18800, daysAgo: 21, description: '\u4eba\u4e8b\u85aa\u8cc7' },
    { suffix: 'labor-2', category: 'LABOR', amount: 19600, daysAgo: 7, description: '\u4eba\u4e8b\u85aa\u8cc7' },
    { suffix: 'charcoal-1', category: 'CHARCOAL', amount: 2600, daysAgo: 25, description: '\u6728\u70ad\u63a1\u8cfc' },
    { suffix: 'charcoal-2', category: 'CHARCOAL', amount: 2800, daysAgo: 12, description: '\u6728\u70ad\u63a1\u8cfc' },
    { suffix: 'flour-1', category: 'FLOUR', amount: 4200, daysAgo: 23, description: '\u9eb5\u7c89\u88dc\u8ca8' },
    { suffix: 'flour-2', category: 'FLOUR', amount: 4600, daysAgo: 10, description: '\u9eb5\u7c89\u88dc\u8ca8' },
    { suffix: 'meat-1', category: 'MEAT', amount: 8800, daysAgo: 18, description: '\u8089\u54c1\u98df\u6750' },
    { suffix: 'meat-2', category: 'MEAT', amount: 9600, daysAgo: 4, description: '\u8089\u54c1\u98df\u6750' },
    { suffix: 'misc', category: 'MISC', amount: 1800, daysAgo: 15, description: '\u6e05\u6f54\u8017\u6750' },
  ]

  for (const expense of expenseTemplates) {
    const expenseDate = new Date(today)
    expenseDate.setDate(today.getDate() - expense.daysAgo)
    expenseDate.setHours(9, 0, 0, 0)

    await prisma.expense.create({
      data: {
        id: `demo-expense-${expense.suffix}`,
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
    update: {
      fileName: 'POS\u539f\u59cb\u8cc7\u6599\u7bc4\u4f8b.csv',
    },
    create: {
      id: 'pos-import-placeholder-1',
      storeId: store.id,
      fileName: 'POS\u539f\u59cb\u8cc7\u6599\u7bc4\u4f8b.csv',
      fileType: 'text/csv',
      importStatus: 'UPLOADED',
      uploadedById: user.id,
    },
  })

  console.log('Seed data created successfully')
  console.log('Demo user: owner@pepper.local / password')
  console.log('Demo store: pepper bun flagship store')

  await app.close()
}

main()
