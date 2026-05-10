import { Injectable } from '@nestjs/common'
import { PrismaService } from '@/common/prisma/prisma.service'
import type { CreateOrderDto, OrderDto } from '@pepper-ops/types'

@Injectable()
export class OrdersService {
  constructor(private prisma: PrismaService) {}

  async create(storeId: string, userId: string, data: CreateOrderDto): Promise<OrderDto> {
    const orderItems = data.items

    // Calculate total amount and prepare order items
    let totalAmount = 0
    const itemsToCreate = []

    for (const item of orderItems) {
      const product = await this.prisma.product.findUnique({
        where: { id: item.productId },
      })

      if (!product) {
        throw new Error(`Product ${item.productId} not found`)
      }

      const subtotal = product.price * item.quantity
      totalAmount += subtotal

      itemsToCreate.push({
        productId: item.productId,
        productNameSnapshot: product.name,
        quantity: item.quantity,
        unitPrice: product.price,
        subtotal,
      })
    }

    const orderNumber = this.generateOrderNumber()

    const order = await this.prisma.order.create({
      data: {
        storeId,
        orderNumber,
        totalAmount,
        paymentMethod: data.paymentMethod,
        createdById: userId,
        items: {
          createMany: {
            data: itemsToCreate,
          },
        },
      },
      include: { items: true },
    })

    return this.formatOrder(order)
  }

  async findByStore(storeId: string): Promise<OrderDto[]> {
    const orders = await this.prisma.order.findMany({
      where: { storeId },
      include: { items: true },
      orderBy: { createdAt: 'desc' },
    })
    return orders.map((order) => this.formatOrder(order))
  }

  async findById(id: string): Promise<OrderDto> {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: { items: true },
    })
    return this.formatOrder(order)
  }

  async cancel(id: string): Promise<OrderDto> {
    const order = await this.prisma.order.update({
      where: { id },
      data: { status: 'CANCELLED' },
      include: { items: true },
    })
    return this.formatOrder(order)
  }

  private generateOrderNumber(): string {
    const timestamp = Date.now()
    const random = Math.floor(Math.random() * 1000)
    return `ORD-${timestamp}-${random}`
  }

  private formatOrder(order: any): OrderDto {
    return {
      id: order.id,
      storeId: order.storeId,
      orderNumber: order.orderNumber,
      totalAmount: order.totalAmount,
      paymentMethod: order.paymentMethod,
      status: order.status,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
      items: order.items.map((item: any) => ({
        id: item.id,
        productNameSnapshot: item.productNameSnapshot,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        subtotal: item.subtotal,
      })),
    }
  }
}
