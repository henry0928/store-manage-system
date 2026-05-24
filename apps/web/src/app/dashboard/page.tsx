'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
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
  RevenueTrendData,
} from '@pepper-ops/types'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'
const chartColors = ['#2563eb', '#16a34a', '#f59e0b', '#dc2626', '#7c3aed', '#0891b2', '#475569']

const L = {
  title: '\u5e97\u4e3b\u7ba1\u7406\u5100\u8868\u677f',
  to: '\u81f3',
  noStore: '\u5c1a\u672a\u7d81\u5b9a\u5e97\u92ea',
  today: '\u4eca\u65e5',
  week: '\u672c\u9031',
  month: '\u672c\u6708',
  custom: '\u81ea\u8a02\u5340\u9593',
  logout: '\u767b\u51fa',
  loadFailed: '\u5100\u8868\u677f\u8cc7\u6599\u8f09\u5165\u5931\u6557',
  accountNoStore: '\u6b64\u5e33\u865f\u5c1a\u672a\u7d81\u5b9a\u5e97\u92ea\u3002',
  revenue: '\u71df\u6536',
  expense: '\u652f\u51fa',
  orders: '\u8a02\u55ae\u6578',
  quantity: '\u6578\u91cf',
  itemQuantity: '\u552e\u51fa\u54c1\u9805\u6578',
  averageOrder: '\u5e73\u5747\u5ba2\u55ae\u50f9',
  totalExpense: '\u7e3d\u652f\u51fa',
  estimatedProfit: '\u9810\u4f30\u6de8\u5229',
  profitNote: '\u9810\u4f30\u6de8\u5229\u50c5\u4f5c\u71df\u904b\u53c3\u8003\uff0c\u4e26\u975e\u6b63\u5f0f\u6703\u8a08\u640d\u76ca\u3002',
  noData: '\u5100\u8868\u677f\u5df2\u9023\u7dda\uff0c\u4f46\u6b64\u65e5\u671f\u5340\u9593\u5c1a\u7121\u5df2\u5b8c\u6210\u8a02\u55ae\u6216\u652f\u51fa\u8cc7\u6599\u3002',
  dailyRevenueTrend: '\u6bcf\u65e5\u71df\u6536\u8da8\u52e2',
  productRanking: '\u5546\u54c1\u92b7\u552e\u6392\u884c',
  expenseDistribution: '\u652f\u51fa\u985e\u5225\u6392\u884c',
  expenseDistributionHint: '\u652f\u51fa\u4e0d\u662f\u6bcf\u65e5\u90fd\u6703\u767c\u751f\uff0c\u652f\u51fa\u985e\u5225\u6392\u884c\u50c5\u5728\u672c\u9031\u3001\u672c\u6708\u6216\u81ea\u8a02\u5340\u9593\u986f\u793a\u3002',
  topExpenseCategory: '\u6700\u5927\u652f\u51fa\u985e\u5225',
  topExpenseShare: '\u6700\u5927\u985e\u5225\u5360\u6bd4',
  noExpenseData: '\u6b64\u5340\u9593\u5c1a\u7121\u652f\u51fa\u8cc7\u6599\u3002',
  paymentMethods: '\u4ed8\u6b3e\u65b9\u5f0f',
  peakHours: '\u71b1\u9580\u92b7\u552e\u6642\u6bb5',
  details: '\u67e5\u770b\u660e\u7d30',
  revenueAnalysis: '\u71df\u6536\u5206\u6790',
  orderAnalysis: '\u8a02\u55ae\u5206\u6790',
  productAnalysis: '\u5546\u54c1\u5206\u6790',
  expenseManagement: '\u652f\u51fa\u7ba1\u7406',
  imports: '\u532f\u5165\u8cc7\u6599',
}

const paymentMethodLabels: Record<string, string> = {
  CASH: '\u73fe\u91d1',
  LINE_PAY: 'LINE Pay',
  CREDIT_CARD: '\u4fe1\u7528\u5361',
  OTHER: '\u5176\u4ed6',
}

const metricLabels: Record<string, string> = {
  revenue: L.revenue,
  expense: L.expense,
  orders: L.orders,
  quantity: L.quantity,
}

interface DashboardData {
  summary: DashboardSummary
  revenueTrend: RevenueTrendData[]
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

const pad2 = (value: number) => String(value).padStart(2, '0')

const formatDate = (date: Date) =>
  `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`

const formatShortDate = (value: string) => {
  const [, month, day] = value.split('-')
  return month && day ? `${Number(month)}/${Number(day)}` : value
}

const formatFullDate = (value: string) => {
  const [year, month, day] = value.split('-')
  return year && month && day ? `${year}/${Number(month)}/${Number(day)}` : value
}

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
    if (rangePreset === 'today') from.setHours(0, 0, 0, 0)
    if (rangePreset === 'week') from.setDate(to.getDate() - 6)
    if (rangePreset === 'month') from.setDate(to.getDate() - 29)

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
          productRanking,
          expenseCategories,
          paymentMethods,
          hourlySales,
        ] = await Promise.all([
          fetch(`${API_URL}/dashboard/summary?${params}`, { headers }),
          fetch(`${API_URL}/dashboard/revenue-trend?${params}`, { headers }),
          fetch(`${API_URL}/dashboard/product-ranking?${params}`, { headers }),
          fetch(`${API_URL}/dashboard/expense-categories?${params}`, { headers }),
          fetch(`${API_URL}/dashboard/payment-methods?${params}`, { headers }),
          fetch(`${API_URL}/dashboard/hourly-sales?${params}`, { headers }),
        ])

        const responses = [
          summary,
          revenueTrend,
          productRanking,
          expenseCategories,
          paymentMethods,
          hourlySales,
        ]
        if (responses.some((response) => !response.ok)) {
          throw new Error(L.loadFailed)
        }

        setData({
          summary: await summary.json(),
          revenueTrend: await revenueTrend.json(),
          productRanking: await productRanking.json(),
          expenseCategories: await expenseCategories.json(),
          paymentMethods: await paymentMethods.json(),
          hourlySales: await hourlySales.json(),
        })
      } catch (err) {
        setError(err instanceof Error ? err.message : L.loadFailed)
      } finally {
        setIsLoading(false)
      }
    }

    loadDashboard()
  }, [dateRange.days, dateRange.from, dateRange.to, token, user?.storeId])

  const topProducts = data.productRanking.slice(0, 5)
  const activeHours = data.hourlySales.filter((hour) => hour.orders > 0)
  const rankedExpenseCategories = [...data.expenseCategories].sort((a, b) => b.amount - a.amount)
  const totalCategoryExpense = rankedExpenseCategories.reduce((sum, item) => sum + item.amount, 0)
  const topExpenseCategory = rankedExpenseCategories[0]
  const topExpenseShare =
    topExpenseCategory && totalCategoryExpense > 0
      ? Math.round((topExpenseCategory.amount / totalCategoryExpense) * 100)
      : 0
  const showExpenseDistribution = rangePreset !== 'today'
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
              <h1 className="text-lg font-semibold text-slate-950">{L.title}</h1>
              <p className="text-xs text-slate-500">
                {dateRange.from} {L.to} {dateRange.to}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={user?.storeId || ''}
                disabled
                className="h-10 rounded-md border border-slate-300 bg-slate-100 px-3 text-sm text-slate-700"
              >
                <option value={user?.storeId || ''}>{user?.storeId || L.noStore}</option>
              </select>
              <select
                value={rangePreset}
                onChange={(event) => setRangePreset(event.target.value as RangePreset)}
                className="h-10 rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-800"
              >
                <option value="today">{L.today}</option>
                <option value="week">{L.week}</option>
                <option value="month">{L.month}</option>
                <option value="custom">{L.custom}</option>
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
                {L.logout}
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
              {L.accountNoStore}
            </div>
          )}

          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <MetricTile label={L.revenue} href="/dashboard/revenue" value={formatCurrency(data.summary.revenue)} isLoading={isLoading} />
            <MetricTile label={L.orders} href="/dashboard/orders" value={data.summary.orderCount.toLocaleString()} isLoading={isLoading} />
            <MetricTile label={L.itemQuantity} href="/dashboard/products" value={data.summary.totalItemQuantity.toLocaleString()} isLoading={isLoading} />
            <MetricTile label={L.averageOrder} href="/dashboard/orders" value={formatCurrency(data.summary.averageOrderValue)} isLoading={isLoading} />
            <MetricTile label={L.totalExpense} href="/dashboard/expenses" value={formatCurrency(data.summary.totalExpense)} isLoading={isLoading} />
            <MetricTile label={L.estimatedProfit} href="/dashboard/expenses" value={formatCurrency(data.summary.estimatedNetProfit)} isLoading={isLoading} />
          </section>

          <p className="mt-3 text-xs text-slate-500">{L.profitNote}</p>

          {!isLoading && !hasOperationsData && (
            <div className="mt-6 rounded-md border border-slate-200 bg-white p-4 text-sm text-slate-600">
              {L.noData}
            </div>
          )}

          <section className="mt-6 grid gap-6 xl:grid-cols-2">
            <Panel title={L.dailyRevenueTrend} href="/dashboard/revenue">
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.revenueTrend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="date" tick={{ fontSize: 12 }} tickFormatter={formatShortDate} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip
                      labelFormatter={formatFullDate}
                      formatter={(value) => [formatCurrency(Number(value)), L.revenue]}
                    />
                    <Bar dataKey="revenue" fill="#2563eb" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Panel>

            <Panel title={L.expenseDistribution} href="/dashboard/expenses">
              {showExpenseDistribution ? (
                rankedExpenseCategories.length > 0 ? (
                  <div className="grid min-h-80 gap-4 lg:grid-cols-[minmax(0,1fr)_190px]">
                    <ResponsiveContainer width="100%" height={320}>
                      <BarChart data={rankedExpenseCategories} layout="vertical" margin={{ left: 18, right: 12 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis type="number" tick={{ fontSize: 12 }} tickFormatter={(value) => `${Number(value) / 1000}k`} />
                        <YAxis type="category" dataKey="categoryLabel" width={96} tick={{ fontSize: 12 }} />
                        <Tooltip
                          formatter={(value) => [
                            formatCurrency(Number(value)),
                            L.expense,
                          ]}
                          labelFormatter={(label) => String(label)}
                        />
                        <Bar dataKey="amount" fill="#dc2626" radius={[0, 6, 6, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                    <div className="flex flex-col justify-center gap-4 rounded-md bg-slate-50 p-4">
                      <div>
                        <p className="text-sm font-medium text-slate-500">{L.totalExpense}</p>
                        <p className="mt-2 text-2xl font-semibold text-slate-950">
                          {formatCurrency(totalCategoryExpense)}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-500">{L.topExpenseCategory}</p>
                        <p className="mt-2 text-lg font-semibold text-slate-950">
                          {topExpenseCategory?.categoryLabel || '-'}
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                          {formatCurrency(topExpenseCategory?.amount || 0)}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-500">{L.topExpenseShare}</p>
                        <p className="mt-2 text-2xl font-semibold text-slate-950">{topExpenseShare}%</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex h-80 items-center rounded-md bg-slate-50 p-6 text-sm text-slate-600">
                    {L.noExpenseData}
                  </div>
                )
              ) : (
                <div className="flex h-80 items-center rounded-md bg-slate-50 p-6 text-sm text-slate-600">
                  {L.expenseDistributionHint}
                </div>
              )}
            </Panel>
          </section>

          <section className="mt-6 grid gap-6 xl:grid-cols-2">
            <Panel title={L.productRanking} href="/dashboard/products">
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={topProducts} layout="vertical" margin={{ left: 24 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis type="number" tick={{ fontSize: 12 }} />
                    <YAxis type="category" dataKey="productName" width={138} tick={{ fontSize: 12 }} />
                    <Tooltip
                      formatter={(value, name) => [
                        Number(value).toLocaleString(),
                        metricLabels[String(name)] || String(name),
                      ]}
                    />
                    <Bar dataKey="quantity" fill="#16a34a" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Panel>

            <Panel title={L.paymentMethods} href="/dashboard/orders">
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.paymentMethods}
                      dataKey="revenue"
                      nameKey="method"
                      outerRadius={96}
                      label={({ method }) => paymentMethodLabels[method] || method}
                    >
                      {data.paymentMethods.map((entry, index) => (
                        <Cell key={entry.method} fill={chartColors[index % chartColors.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value, name, item) => [
                        formatCurrency(Number(value)),
                        paymentMethodLabels[String(item.payload.method)] || String(name),
                      ]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </Panel>
          </section>

          <section className="mt-6 grid gap-6 xl:grid-cols-2">
            <Panel title={L.peakHours} href="/dashboard/orders">
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={activeHours.length > 0 ? activeHours : data.hourlySales}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="hour" tick={{ fontSize: 12 }} tickFormatter={(hour) => `${hour}:00`} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip
                      labelFormatter={(hour) => `${hour}:00`}
                      formatter={(value, name) =>
                        name === 'revenue'
                          ? [formatCurrency(Number(value)), L.revenue]
                          : [Number(value).toLocaleString(), metricLabels[String(name)] || String(name)]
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
              [L.revenueAnalysis, '/dashboard/revenue'],
              [L.orderAnalysis, '/dashboard/orders'],
              [L.productAnalysis, '/dashboard/products'],
              [L.expenseManagement, '/dashboard/expenses'],
              [L.imports, '/dashboard/imports'],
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
          {L.details}
        </Link>
      </div>
      <div className="mt-4">{children}</div>
    </div>
  )
}
