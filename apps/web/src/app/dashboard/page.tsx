'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { useAuth } from '@/context/AuthContext'
import type {
  DashboardSummary,
  ExpenseCategoryData,
  HourlySalesData,
  PaymentMethodData,
  ProductRankingData,
  RevenueExpenseData,
  RevenueTrendData,
} from '@pepper-ops/types'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'
const chartColors = ['#2563eb', '#16a34a', '#f59e0b', '#dc2626', '#7c3aed', '#0891b2', '#475569']

interface DashboardData {
  summary: DashboardSummary
  revenueTrend: RevenueTrendData[]
  revenueExpense: RevenueExpenseData[]
  productRanking: ProductRankingData[]
  expenseCategories: ExpenseCategoryData[]
  paymentMethods: PaymentMethodData[]
  hourlySales: HourlySalesData[]
}

const emptySummary: DashboardSummary = {
  todayRevenue: 0,
  todayOrders: 0,
  averageOrderValue: 0,
  monthToDateRevenue: 0,
  yesterdayRevenue: 0,
  revenue: 0,
  orderCount: 0,
  totalItemQuantity: 0,
  totalExpense: 0,
  estimatedNetProfit: 0,
}

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('zh-TW', {
    style: 'currency',
    currency: 'TWD',
    maximumFractionDigits: 0,
  }).format(value)

const formatDate = (date: Date) => date.toISOString().split('T')[0]

type RangePreset = 'today' | 'week' | 'month' | 'custom'

export default function DashboardPage() {
  const { user, token, logout } = useAuth()
  const [rangePreset, setRangePreset] = useState<RangePreset>('month')
  const [customFrom, setCustomFrom] = useState(() => {
    const date = new Date()
    date.setDate(date.getDate() - 29)
    return formatDate(date)
  })
  const [customTo, setCustomTo] = useState(() => formatDate(new Date()))
  const [data, setData] = useState<DashboardData>({
    summary: emptySummary,
    revenueTrend: [],
    revenueExpense: [],
    productRanking: [],
    expenseCategories: [],
    paymentMethods: [],
    hourlySales: [],
  })
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const dateRange = useMemo(() => {
    if (rangePreset === 'custom') {
      return { from: customFrom, to: customTo, days: getDayCount(customFrom, customTo) }
    }

    const to = new Date()
    const from = new Date()
    if (rangePreset === 'today') {
      from.setHours(0, 0, 0, 0)
    }
    if (rangePreset === 'week') {
      from.setDate(to.getDate() - 6)
    }
    if (rangePreset === 'month') {
      from.setDate(to.getDate() - 29)
    }

    return {
      from: formatDate(from),
      to: formatDate(to),
      days: rangePreset === 'today' ? 1 : rangePreset === 'week' ? 7 : 30,
    }
  }, [customFrom, customTo, rangePreset])

  useEffect(() => {
    if (!token || !user?.storeId) {
      setIsLoading(false)
      return
    }

    const params = new URLSearchParams({
      storeId: user.storeId,
      from: dateRange.from,
      to: dateRange.to,
      days: String(dateRange.days),
    })

    const headers = { Authorization: `Bearer ${token}` }

    async function loadDashboard() {
      setIsLoading(true)
      setError('')
      try {
        const [
          summary,
          revenueTrend,
          revenueExpense,
          productRanking,
          expenseCategories,
          paymentMethods,
          hourlySales,
        ] = await Promise.all([
          fetch(`${API_URL}/dashboard/summary?${params}`, { headers }),
          fetch(`${API_URL}/dashboard/revenue-trend?${params}`, { headers }),
          fetch(`${API_URL}/dashboard/revenue-expense?${params}`, { headers }),
          fetch(`${API_URL}/dashboard/product-ranking?${params}`, { headers }),
          fetch(`${API_URL}/dashboard/expense-categories?${params}`, { headers }),
          fetch(`${API_URL}/dashboard/payment-methods?${params}`, { headers }),
          fetch(`${API_URL}/dashboard/hourly-sales?${params}`, { headers }),
        ])

        const responses = [
          summary,
          revenueTrend,
          revenueExpense,
          productRanking,
          expenseCategories,
          paymentMethods,
          hourlySales,
        ]
        if (responses.some((response) => !response.ok)) {
          throw new Error('Failed to load dashboard data')
        }

        setData({
          summary: await summary.json(),
          revenueTrend: await revenueTrend.json(),
          revenueExpense: await revenueExpense.json(),
          productRanking: await productRanking.json(),
          expenseCategories: await expenseCategories.json(),
          paymentMethods: await paymentMethods.json(),
          hourlySales: await hourlySales.json(),
        })
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load dashboard data')
      } finally {
        setIsLoading(false)
      }
    }

    loadDashboard()
  }, [dateRange.days, dateRange.from, dateRange.to, token, user?.storeId])

  const topProducts = data.productRanking.slice(0, 5)
  const activeHours = data.hourlySales.filter((hour) => hour.orders > 0)
  const hasOperationsData =
    data.summary.revenue > 0 ||
    data.summary.totalExpense > 0 ||
    data.productRanking.length > 0

  return (
    <ProtectedRoute>
      <main className="min-h-screen bg-slate-50">
        <nav className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex min-h-16 max-w-7xl flex-col gap-3 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
            <div>
              <h1 className="text-lg font-semibold text-slate-950">Owner Dashboard</h1>
              <p className="text-xs text-slate-500">
                {dateRange.from} to {dateRange.to}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={user?.storeId || ''}
                disabled
                className="h-10 rounded-md border border-slate-300 bg-slate-100 px-3 text-sm text-slate-700"
              >
                <option value={user?.storeId || ''}>{user?.storeId || 'No store'}</option>
              </select>
              <select
                value={rangePreset}
                onChange={(event) => setRangePreset(event.target.value as RangePreset)}
                className="h-10 rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-800"
              >
                <option value="today">Today</option>
                <option value="week">This Week</option>
                <option value="month">This Month</option>
                <option value="custom">Custom Range</option>
              </select>
              {rangePreset === 'custom' && (
                <>
                  <input
                    type="date"
                    value={customFrom}
                    onChange={(event) => setCustomFrom(event.target.value)}
                    className="h-10 rounded-md border border-slate-300 px-3 text-sm"
                  />
                  <input
                    type="date"
                    value={customTo}
                    onChange={(event) => setCustomTo(event.target.value)}
                    className="h-10 rounded-md border border-slate-300 px-3 text-sm"
                  />
                </>
              )}
              <span className="text-sm text-slate-700">{user?.name}</span>
              <button
                onClick={logout}
                className="h-10 rounded-md border border-slate-300 px-3 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Logout
              </button>
            </div>
          </div>
        </nav>

        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          {error && (
            <div className="mb-4 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800">
              {error}
            </div>
          )}

          {!user?.storeId && (
            <div className="mb-4 rounded-md border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              This account is not linked to a store yet.
            </div>
          )}

          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <MetricTile label="Revenue" href="/dashboard/revenue" value={formatCurrency(data.summary.revenue)} isLoading={isLoading} />
            <MetricTile label="Order Count" href="/dashboard/orders" value={data.summary.orderCount.toLocaleString()} isLoading={isLoading} />
            <MetricTile label="Total Item Quantity" href="/dashboard/products" value={data.summary.totalItemQuantity.toLocaleString()} isLoading={isLoading} />
            <MetricTile label="Average Order Value" href="/dashboard/orders" value={formatCurrency(data.summary.averageOrderValue)} isLoading={isLoading} />
            <MetricTile label="Total Expense" href="/dashboard/expenses" value={formatCurrency(data.summary.totalExpense)} isLoading={isLoading} />
            <MetricTile label="Estimated Net Profit" href="/dashboard/expenses" value={formatCurrency(data.summary.estimatedNetProfit)} isLoading={isLoading} />
          </section>

          <p className="mt-3 text-xs text-slate-500">
            Estimated net profit is an operational estimate only, not formal accounting profit.
          </p>

          {!isLoading && !hasOperationsData && (
            <div className="mt-6 rounded-md border border-slate-200 bg-white p-4 text-sm text-slate-600">
              Dashboard is connected, but there are no completed orders or expenses in this date range yet.
            </div>
          )}

          <section className="mt-6 grid gap-6 xl:grid-cols-2">
            <Panel title="Daily Revenue Trend" href="/dashboard/revenue">
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.revenueTrend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                    <Line type="monotone" dataKey="revenue" stroke="#2563eb" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Panel>

            <Panel title="Revenue vs Expense" href="/dashboard/expenses">
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.revenueExpense}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                    <Bar dataKey="revenue" fill="#2563eb" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="expense" fill="#dc2626" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Panel>
          </section>

          <section className="mt-6 grid gap-6 xl:grid-cols-2">
            <Panel title="Product Sales Ranking" href="/dashboard/products">
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={topProducts} layout="vertical" margin={{ left: 24 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis type="number" tick={{ fontSize: 12 }} />
                    <YAxis type="category" dataKey="productName" width={118} tick={{ fontSize: 12 }} />
                    <Tooltip formatter={(value) => Number(value).toLocaleString()} />
                    <Bar dataKey="quantity" fill="#16a34a" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Panel>

            <Panel title="Expense Category Distribution" href="/dashboard/expenses">
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.expenseCategories}
                      dataKey="amount"
                      nameKey="categoryLabel"
                      innerRadius={58}
                      outerRadius={104}
                      label={({ categoryLabel }) => categoryLabel}
                    >
                      {data.expenseCategories.map((entry, index) => (
                        <Cell key={entry.category} fill={chartColors[index % chartColors.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </Panel>
          </section>

          <section className="mt-6 grid gap-6 xl:grid-cols-2">
            <Panel title="Payment Methods" href="/dashboard/orders">
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={data.paymentMethods} dataKey="revenue" nameKey="method" outerRadius={96} label={({ method }) => method}>
                      {data.paymentMethods.map((entry, index) => (
                        <Cell key={entry.method} fill={chartColors[index % chartColors.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </Panel>

            <Panel title="Peak Sales Hours" href="/dashboard/orders">
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={activeHours.length > 0 ? activeHours : data.hourlySales}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="hour" tick={{ fontSize: 12 }} tickFormatter={(hour) => `${hour}:00`} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip
                      labelFormatter={(hour) => `${hour}:00`}
                      formatter={(value, name) =>
                        name === 'revenue' ? formatCurrency(Number(value)) : Number(value).toLocaleString()
                      }
                    />
                    <Bar dataKey="orders" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Panel>
          </section>

          <section className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {[
              ['Revenue', '/dashboard/revenue'],
              ['Orders', '/dashboard/orders'],
              ['Products', '/dashboard/products'],
              ['Expenses', '/dashboard/expenses'],
              ['Imports', '/dashboard/imports'],
            ].map(([label, href]) => (
              <Link key={href} href={href} className="rounded-md border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-800 hover:border-slate-300 hover:bg-slate-100">
                {label}
              </Link>
            ))}
          </section>
        </div>
      </main>
    </ProtectedRoute>
  )
}

function getDayCount(from: string, to: string) {
  const fromDate = new Date(from)
  const toDate = new Date(to)
  const diff = toDate.getTime() - fromDate.getTime()
  return Math.max(1, Math.floor(diff / 86_400_000) + 1)
}

function MetricTile({
  label,
  value,
  href,
  isLoading,
}: {
  label: string
  value: string
  href: string
  isLoading: boolean
}) {
  return (
    <Link href={href} className="rounded-md border border-slate-200 bg-white p-5 hover:border-slate-300 hover:shadow-sm">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="mt-3 min-h-9 text-3xl font-semibold text-slate-950">
        {isLoading ? '...' : value}
      </p>
    </Link>
  )
}

function Panel({
  title,
  href,
  children,
}: {
  title: string
  href: string
  children: React.ReactNode
}) {
  return (
    <div className="rounded-md border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-slate-950">{title}</h2>
        <Link href={href} className="text-sm font-medium text-blue-700 hover:text-blue-900">
          Details
        </Link>
      </div>
      <div className="mt-4">{children}</div>
    </div>
  )
}
