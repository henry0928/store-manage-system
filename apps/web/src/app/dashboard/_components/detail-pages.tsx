'use client'

import { FormEvent, useEffect, useMemo, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { useAuth } from '@/context/AuthContext'
import type {
  CreateExpenseDto,
  ExpenseCategory,
  ExpenseDto,
  HourlySalesData,
  OrderDto,
  PaymentMethodData,
  PosImportDto,
  ProductDto,
  ProductRankingData,
  RevenueExpenseData,
  RevenueTrendData,
} from '@pepper-ops/types'
import { expenseCategoryLabels } from '@pepper-ops/types'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'
const expenseCategories = Object.keys(expenseCategoryLabels) as ExpenseCategory[]

const L = {
  drillDown: '\u71df\u904b\u660e\u7d30\u5206\u6790',
  backDashboard: '\u56de\u5230\u5100\u8868\u677f',
  revenue: '\u71df\u6536',
  expense: '\u652f\u51fa',
  orders: '\u8a02\u55ae\u6578',
  quantity: '\u6578\u91cf',
  revenueDetail: '\u71df\u6536\u660e\u7d30',
  totalRevenue: '\u5340\u9593\u7e3d\u71df\u6536',
  averageDailyRevenue: '\u5e73\u5747\u6bcf\u65e5\u71df\u6536',
  recentSevenDayAverage: '\u8fd1 7 \u65e5\u5e73\u5747',
  previousSevenDayAverage: '\u524d 7 \u65e5\u5e73\u5747',
  revenueGrowth: '\u71df\u6536\u6210\u9577\u7387',
  highestRevenueDay: '\u6700\u9ad8\u71df\u6536\u65e5',
  lowestRevenueDay: '\u6700\u4f4e\u71df\u6536\u65e5',
  weekendRevenueShare: '\u9031\u672b\u71df\u6536\u5360\u6bd4',
  weekdayAverage: '\u5e73\u65e5\u5e73\u5747\u71df\u6536',
  weekendAverage: '\u9031\u672b\u5e73\u5747\u71df\u6536',
  weekendLift: '\u9031\u672b\u63d0\u5347\u5e45\u5ea6',
  lowRevenueDays: '\u4f4e\u71df\u6536\u63d0\u9192\u65e5',
  noLowRevenueDays: '\u6b64\u5340\u9593\u6c92\u6709\u660e\u986f\u4f4e\u65bc\u5e73\u5747\u7684\u65e5\u671f\u3002',
  averageReference: '\u5e73\u5747',
  formula: '\u8a08\u7b97\u516c\u5f0f',
  revenueAnalysisSummary: '\u71df\u6536\u5206\u6790\u6458\u8981',
  weekdayWeekendAnalysis: '\u5e73\u65e5\u8207\u9031\u672b\u5206\u6790',
  formulaReference: '\u6307\u6a19\u516c\u5f0f\u53c3\u8003',
  dailyRevenue: '\u6bcf\u65e5\u71df\u6536',
  revenueExpense: '\u71df\u6536\u8207\u652f\u51fa',
  orderDetail: '\u8a02\u55ae\u660e\u7d30',
  paymentMethods: '\u4ed8\u6b3e\u65b9\u5f0f',
  method: '\u4ed8\u6b3e\u65b9\u5f0f',
  peakHours: '\u71b1\u9580\u92b7\u552e\u6642\u6bb5',
  orderList: '\u8a02\u55ae\u5217\u8868',
  orderNumber: '\u8a02\u55ae\u7de8\u865f',
  status: '\u72c0\u614b',
  payment: '\u4ed8\u6b3e',
  amount: '\u91d1\u984d',
  items: '\u54c1\u9805',
  productDetail: '\u5546\u54c1\u660e\u7d30',
  productRanking: '\u5546\u54c1\u92b7\u552e\u6392\u884c',
  contribution: '\u71df\u6536\u8ca2\u737b',
  productCatalog: '\u5546\u54c1\u76ee\u9304',
  product: '\u5546\u54c1',
  category: '\u5206\u985e',
  price: '\u50f9\u683c',
  active: '\u555f\u7528',
  inactive: '\u505c\u7528',
  expenseDetail: '\u652f\u51fa\u660e\u7d30',
  totalExpense: '\u5340\u9593\u7e3d\u652f\u51fa',
  expenseRate: '\u652f\u51fa\u7387',
  estimatedNetProfit: '\u9810\u4f30\u6de8\u5229',
  netCashChange: '\u5340\u9593\u6de8\u73fe\u91d1\u8b8a\u5316',
  maxExpenseCategory: '\u6700\u5927\u652f\u51fa\u985e\u5225',
  averageDailyExpense: '\u5e73\u5747\u6bcf\u65e5\u652f\u51fa',
  expenseCategoryRanking: '\u652f\u51fa\u985e\u5225\u6392\u884c',
  dailyExpenseTrend: '\u6bcf\u65e5\u652f\u51fa\u8d8a\u52e2',
  revenueExpenseComparison: '\u71df\u6536\u8207\u652f\u51fa\u6bd4\u8f03',
  highExpenseDays: '\u9ad8\u652f\u51fa\u63d0\u9192\u65e5',
  noHighExpenseDays: '\u6b64\u5340\u9593\u6c92\u6709\u660e\u986f\u9ad8\u65bc\u5e73\u5747\u7684\u652f\u51fa\u65e5\u3002',
  cashFlowNote: '\u5340\u9593\u6de8\u73fe\u91d1\u8b8a\u5316\u70ba\u71df\u6536\u6263\u9664\u652f\u51fa\u7684\u4f30\u7b97\u7d50\u679c\uff0c\u5c1a\u672a\u5305\u542b\u671f\u521d\u73fe\u91d1\u3001\u672a\u5165\u5e33\u6b3e\u9805\u8207\u5176\u4ed6\u73fe\u91d1\u8abf\u6574\u3002',
  expenseAnalysisSummary: '\u652f\u51fa\u5206\u6790\u6458\u8981',
  createExpense: '\u65b0\u589e\u624b\u52d5\u652f\u51fa',
  description: '\u652f\u51fa\u8aaa\u660e',
  addExpense: '\u65b0\u589e\u652f\u51fa',
  expenseHistory: '\u652f\u51fa\u7d00\u9304',
  allCategories: '\u5168\u90e8\u985e\u5225',
  date: '\u65e5\u671f',
  delete: '\u522a\u9664',
  importDetail: '\u532f\u5165\u660e\u7d30',
  posPlaceholder: 'POS \u539f\u59cb\u8cc7\u6599\u4e0a\u50b3\u4fdd\u7559\u5340',
  createImport: '\u5efa\u7acb\u532f\u5165\u7d00\u9304',
  importNote: '\u76ee\u524d\u50c5\u4fdd\u7559\u4e0a\u50b3\u7d00\u9304\u3002\u89e3\u6790\u3001\u9810\u89bd\u3001\u78ba\u8a8d\u8207\u5beb\u5165\u8a02\u55ae\u6703\u5728\u5f8c\u7e8c\u7248\u672c\u5be6\u4f5c\u3002',
  importHistory: '\u532f\u5165\u7d00\u9304',
  file: '\u6a94\u6848',
  type: '\u985e\u578b',
  uploaded: '\u4e0a\u50b3\u65e5\u671f',
  noData: '\u76ee\u524d\u5340\u9593\u6c92\u6709\u8cc7\u6599\u3002',
  loadFailed: '\u660e\u7d30\u8cc7\u6599\u8f09\u5165\u5931\u6557\uff0c\u8acb\u7a0d\u5f8c\u518d\u8a66\u3002',
}

const paymentMethodLabels: Record<string, string> = {
  CASH: '\u73fe\u91d1',
  LINE_PAY: 'LINE Pay',
  CREDIT_CARD: '\u4fe1\u7528\u5361',
  OTHER: '\u5176\u4ed6',
}

const orderStatusLabels: Record<string, string> = {
  COMPLETED: '\u5df2\u5b8c\u6210',
  CANCELLED: '\u5df2\u53d6\u6d88',
}

const importStatusLabels: Record<string, string> = {
  UPLOADED: '\u5df2\u4e0a\u50b3',
  PARSING_RESERVED: '\u4fdd\u7559\u89e3\u6790',
  PREVIEW_RESERVED: '\u4fdd\u7559\u9810\u89bd',
  CONFIRM_RESERVED: '\u4fdd\u7559\u78ba\u8a8d',
  COMMITTED: '\u5df2\u5beb\u5165',
  FAILED: '\u5931\u6557',
}

const metricLabels: Record<string, string> = {
  revenue: L.revenue,
  expense: L.expense,
  orders: L.orders,
  quantity: L.quantity,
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

const formatPercent = (value: number) => `${Math.round(value)}%`

const parseLocalDate = (value: string) => {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day)
}

const averageRevenue = (items: RevenueTrendData[]) =>
  items.length > 0 ? items.reduce((sum, item) => sum + item.revenue, 0) / items.length : 0

const formatDateWithRevenue = (item?: RevenueTrendData) =>
  item ? `${formatShortDate(item.date)} ${formatCurrency(item.revenue)}` : '-'

const formatSignedCurrency = (value: number) =>
  `${value > 0 ? '+' : ''}${formatCurrency(value)}`

function defaultRange() {
  const to = new Date()
  const from = new Date()
  from.setDate(to.getDate() - 29)
  return { from: formatDate(from), to: formatDate(to), days: '30' }
}

function getDayCount(from: string, to: string) {
  const fromDate = parseLocalDate(from)
  const toDate = parseLocalDate(to)
  const diff = toDate.getTime() - fromDate.getTime()
  return Math.max(1, Math.floor(diff / 86_400_000) + 1)
}

function authHeaders(token: string) {
  return { Authorization: `Bearer ${token}` }
}

function goToDashboard() {
  window.location.assign('/dashboard')
}

function DetailShell({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <ProtectedRoute>
      <main className="min-h-screen bg-slate-50">
        <nav className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
            <div>
              <h1 className="text-lg font-semibold text-slate-950">{title}</h1>
              <p className="text-xs text-slate-500">{L.drillDown}</p>
            </div>
            <button
              type="button"
              onClick={goToDashboard}
              className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              {L.backDashboard}
            </button>
          </div>
        </nav>
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">{children}</div>
      </main>
    </ProtectedRoute>
  )
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-md border border-slate-200 bg-white p-5">
      <h2 className="text-base font-semibold text-slate-950">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  )
}

function useDefaultRange() {
  return useMemo(defaultRange, [])
}

function buildDashboardParams(range: ReturnType<typeof defaultRange>, storeId: string) {
  return new URLSearchParams({ ...range, storeId }).toString()
}

export function RevenueDetailPage() {
  const { user, token } = useAuth()
  const range = useDefaultRange()
  const [trend, setTrend] = useState<RevenueTrendData[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    if (!token || !user?.storeId) return
    const authToken = token
    const params = buildDashboardParams(range, user.storeId)
    let isActive = true

    async function loadRevenueDetail() {
      setError('')
      try {
        const trendResponse = await fetch(`${API_URL}/dashboard/revenue-trend?${params}`, {
          headers: authHeaders(authToken),
        })

        if (!trendResponse.ok) {
          throw new Error(L.loadFailed)
        }

        const trendData = await trendResponse.json()

        if (!isActive) return
        setTrend(trendData)
      } catch (err) {
        if (!isActive) return
        setError(err instanceof Error ? err.message : L.loadFailed)
      }
    }

    loadRevenueDetail()
    return () => {
      isActive = false
    }
  }, [range, token, user?.storeId])

  const analysis = useMemo(() => {
    const totalRevenue = trend.reduce((sum, day) => sum + day.revenue, 0)
    const averageDailyRevenue = averageRevenue(trend)
    const recentSevenDays = trend.slice(-7)
    const previousSevenDays = trend.slice(-14, -7)
    const recentSevenDayAverage = averageRevenue(recentSevenDays)
    const previousSevenDayAverage = averageRevenue(previousSevenDays)
    const revenueGrowth =
      previousSevenDayAverage > 0
        ? ((recentSevenDayAverage - previousSevenDayAverage) / previousSevenDayAverage) * 100
        : 0
    const highestRevenueDay = trend.reduce<RevenueTrendData | undefined>(
      (highest, day) => (!highest || day.revenue > highest.revenue ? day : highest),
      undefined,
    )
    const lowestRevenueDay = trend.reduce<RevenueTrendData | undefined>(
      (lowest, day) => (!lowest || day.revenue < lowest.revenue ? day : lowest),
      undefined,
    )

    const weekdayDays = trend.filter((day) => {
      const weekDay = parseLocalDate(day.date).getDay()
      return weekDay >= 1 && weekDay <= 4
    })
    const weekendDays = trend.filter((day) => {
      const weekDay = parseLocalDate(day.date).getDay()
      return weekDay === 5 || weekDay === 6 || weekDay === 0
    })
    const weekdayAverage = averageRevenue(weekdayDays)
    const weekendAverage = averageRevenue(weekendDays)
    const weekendRevenue = weekendDays.reduce((sum, day) => sum + day.revenue, 0)
    const weekendRevenueShare = totalRevenue > 0 ? (weekendRevenue / totalRevenue) * 100 : 0
    const weekendLift =
      weekdayAverage > 0 ? ((weekendAverage - weekdayAverage) / weekdayAverage) * 100 : 0
    const lowRevenueThreshold = averageDailyRevenue * 0.7
    const lowRevenueDays =
      averageDailyRevenue > 0 ? trend.filter((day) => day.revenue < lowRevenueThreshold) : []

    return {
      totalRevenue,
      averageDailyRevenue,
      recentSevenDayAverage,
      previousSevenDayAverage,
      revenueGrowth,
      highestRevenueDay,
      lowestRevenueDay,
      weekendRevenueShare,
      weekdayAverage,
      weekendAverage,
      weekendLift,
      lowRevenueThreshold,
      lowRevenueDays,
    }
  }, [trend])

  return (
    <DetailShell title={L.revenueDetail}>
      {error && (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {error}
        </div>
      )}
      <section>
        <Panel title={L.dailyRevenue}>
          <div className="h-96">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} tickFormatter={formatShortDate} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  labelFormatter={formatFullDate}
                  formatter={(value) => [formatCurrency(Number(value)), L.revenue]}
                />
                <ReferenceLine
                  y={analysis.averageDailyRevenue}
                  stroke="#64748b"
                  strokeDasharray="4 4"
                  label={{ value: L.averageReference, position: 'insideTopRight', fill: '#475569', fontSize: 12 }}
                />
                <Bar dataKey="revenue" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </section>
      <section className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricPanel
          title={L.totalRevenue}
          value={formatCurrency(analysis.totalRevenue)}
          formula={'\u5340\u9593\u7e3d\u71df\u6536 = \u9078\u5b9a\u671f\u9593\u5167\u6bcf\u65e5\u71df\u6536\u52a0\u7e3d'}
        />
        <MetricPanel
          title={L.averageDailyRevenue}
          value={formatCurrency(analysis.averageDailyRevenue)}
          formula={'\u5e73\u5747\u6bcf\u65e5\u71df\u6536 = \u5340\u9593\u7e3d\u71df\u6536 / \u5340\u9593\u5929\u6578'}
        />
        <MetricPanel
          title={L.recentSevenDayAverage}
          value={formatCurrency(analysis.recentSevenDayAverage)}
          formula={'\u8fd1 7 \u65e5\u5e73\u5747 = \u6700\u8fd1 7 \u5929\u71df\u6536\u52a0\u7e3d / 7'}
        />
        <MetricPanel
          title={L.revenueGrowth}
          value={formatPercent(analysis.revenueGrowth)}
          formula={'\u71df\u6536\u6210\u9577\u7387 = (\u8fd1 7 \u65e5\u5e73\u5747 - \u524d 7 \u65e5\u5e73\u5747) / \u524d 7 \u65e5\u5e73\u5747 * 100%'}
        />
      </section>
      <section className="mt-6 grid gap-6 xl:grid-cols-2">
        <Panel title={L.revenueAnalysisSummary}>
          <SimpleTable
            headers={['\u6307\u6a19', '\u6578\u503c', L.formula]}
            emphasizeFirstColumn
            formulaColumnIndex={2}
            rows={[
              [
                L.previousSevenDayAverage,
                formatCurrency(analysis.previousSevenDayAverage),
                '\u524d 7 \u65e5\u5e73\u5747 = \u6700\u8fd1 7 \u65e5\u4e4b\u524d\u7684 7 \u5929\u71df\u6536\u52a0\u7e3d / 7',
              ],
              [
                L.highestRevenueDay,
                formatDateWithRevenue(analysis.highestRevenueDay),
                '\u6700\u9ad8\u71df\u6536\u65e5 = \u6bcf\u65e5\u71df\u6536\u4e2d\u91d1\u984d\u6700\u9ad8\u7684\u65e5\u671f',
              ],
              [
                L.lowestRevenueDay,
                formatDateWithRevenue(analysis.lowestRevenueDay),
                '\u6700\u4f4e\u71df\u6536\u65e5 = \u6bcf\u65e5\u71df\u6536\u4e2d\u91d1\u984d\u6700\u4f4e\u7684\u65e5\u671f',
              ],
            ]}
          />
        </Panel>
        <Panel title={L.weekdayWeekendAnalysis}>
          <SimpleTable
            headers={['\u6307\u6a19', '\u6578\u503c', L.formula]}
            emphasizeFirstColumn
            formulaColumnIndex={2}
            rows={[
              [
                L.weekendRevenueShare,
                formatPercent(analysis.weekendRevenueShare),
                '\u9031\u672b\u71df\u6536\u5360\u6bd4 = \u9031\u4e94\u81f3\u9031\u65e5\u71df\u6536\u52a0\u7e3d / \u5340\u9593\u7e3d\u71df\u6536 * 100%',
              ],
              [
                L.weekdayAverage,
                formatCurrency(analysis.weekdayAverage),
                '\u5e73\u65e5\u5e73\u5747\u71df\u6536 = \u9031\u4e00\u81f3\u9031\u56db\u71df\u6536\u52a0\u7e3d / \u9031\u4e00\u81f3\u9031\u56db\u5929\u6578',
              ],
              [
                L.weekendAverage,
                formatCurrency(analysis.weekendAverage),
                '\u9031\u672b\u5e73\u5747\u71df\u6536 = \u9031\u4e94\u81f3\u9031\u65e5\u71df\u6536\u52a0\u7e3d / \u9031\u4e94\u81f3\u9031\u65e5\u5929\u6578',
              ],
              [
                L.weekendLift,
                formatPercent(analysis.weekendLift),
                '\u9031\u672b\u63d0\u5347\u5e45\u5ea6 = (\u9031\u672b\u5e73\u5747\u71df\u6536 - \u5e73\u65e5\u5e73\u5747\u71df\u6536) / \u5e73\u65e5\u5e73\u5747\u71df\u6536 * 100%',
              ],
            ]}
          />
        </Panel>
      </section>
      <section className="mt-6">
        <Panel title={L.lowRevenueDays}>
          <SimpleTable
            headers={[L.date, L.revenue, L.formula]}
            emphasizeFirstColumn
            formulaColumnIndex={2}
            rows={
              analysis.lowRevenueDays.length > 0
                ? analysis.lowRevenueDays.map((day) => [
                    formatFullDate(day.date),
                    formatCurrency(day.revenue),
                    `\u4f4e\u71df\u6536\u65e5 = \u6bcf\u65e5\u71df\u6536 < \u5e73\u5747\u6bcf\u65e5\u71df\u6536 * 70% (${formatCurrency(analysis.lowRevenueThreshold)})`,
                  ])
                : [[L.noLowRevenueDays, '', '\u4f4e\u71df\u6536\u65e5 = \u6bcf\u65e5\u71df\u6536 < \u5e73\u5747\u6bcf\u65e5\u71df\u6536 * 70%']]
            }
          />
        </Panel>
      </section>
    </DetailShell>
  )
}

export function OrdersDetailPage() {
  const { user, token } = useAuth()
  const range = useDefaultRange()
  const [orders, setOrders] = useState<OrderDto[]>([])
  const [payments, setPayments] = useState<PaymentMethodData[]>([])
  const [hours, setHours] = useState<HourlySalesData[]>([])

  useEffect(() => {
    if (!token || !user?.storeId) return
    const params = buildDashboardParams(range, user.storeId)
    Promise.all([
      fetch(`${API_URL}/orders/store/${user.storeId}`, { headers: authHeaders(token) }),
      fetch(`${API_URL}/dashboard/payment-methods?${params}`, { headers: authHeaders(token) }),
      fetch(`${API_URL}/dashboard/hourly-sales?${params}`, { headers: authHeaders(token) }),
    ]).then(async ([ordersResponse, paymentsResponse, hoursResponse]) => {
      if (ordersResponse.ok) setOrders(await ordersResponse.json())
      if (paymentsResponse.ok) setPayments(await paymentsResponse.json())
      if (hoursResponse.ok) setHours(await hoursResponse.json())
    })
  }, [range, token, user?.storeId])

  return (
    <DetailShell title={L.orderDetail}>
      <section className="grid gap-6 xl:grid-cols-2">
        <Panel title={L.paymentMethods}>
          <SimpleTable
            headers={[L.method, L.orders, L.revenue]}
            rows={payments.map((item) => [paymentMethodLabels[item.method] || item.method, item.count, formatCurrency(item.revenue)])}
          />
        </Panel>
        <Panel title={L.peakHours}>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={hours.filter((hour) => hour.orders > 0)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="hour" tickFormatter={(hour) => `${hour}:00`} />
                <YAxis />
                <Tooltip formatter={(value, name) => [Number(value).toLocaleString(), metricLabels[String(name)] || String(name)]} />
                <Bar dataKey="orders" fill="#f59e0b" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </section>
      <div className="mt-6">
        <Panel title={L.orderList}>
          <SimpleTable
            headers={[L.orderNumber, L.status, L.payment, L.amount, L.items]}
            rows={orders.map((order) => [
              order.orderNumber,
              orderStatusLabels[order.status] || order.status,
              paymentMethodLabels[order.paymentMethod] || order.paymentMethod,
              formatCurrency(order.totalAmount),
              order.items.map((item) => `${item.productNameSnapshot} x${item.quantity}`).join(', '),
            ])}
          />
        </Panel>
      </div>
    </DetailShell>
  )
}

export function ProductsDetailPage() {
  const { user, token } = useAuth()
  const range = useDefaultRange()
  const [products, setProducts] = useState<ProductDto[]>([])
  const [ranking, setRanking] = useState<ProductRankingData[]>([])

  useEffect(() => {
    if (!token || !user?.storeId) return
    const params = buildDashboardParams(range, user.storeId)
    Promise.all([
      fetch(`${API_URL}/products/store/${user.storeId}`, { headers: authHeaders(token) }),
      fetch(`${API_URL}/dashboard/product-ranking?${params}`, { headers: authHeaders(token) }),
    ]).then(async ([productsResponse, rankingResponse]) => {
      if (productsResponse.ok) setProducts(await productsResponse.json())
      if (rankingResponse.ok) setRanking(await rankingResponse.json())
    })
  }, [range, token, user?.storeId])

  return (
    <DetailShell title={L.productDetail}>
      <section className="grid gap-6 xl:grid-cols-2">
        <Panel title={L.productRanking}>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ranking} layout="vertical" margin={{ left: 24 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" />
                <YAxis type="category" dataKey="productName" width={138} />
                <Tooltip formatter={(value, name) => [Number(value).toLocaleString(), metricLabels[String(name)] || String(name)]} />
                <Bar dataKey="quantity" fill="#16a34a" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel title={L.contribution}>
          <SimpleTable
            headers={[L.product, L.quantity, L.revenue]}
            rows={ranking.map((item) => [item.productName, item.quantity, formatCurrency(item.revenue)])}
          />
        </Panel>
      </section>
      <div className="mt-6">
        <Panel title={L.productCatalog}>
          <SimpleTable
            headers={[L.product, L.category, L.price, L.status]}
            rows={products.map((product) => [
              product.name,
              product.category || '',
              formatCurrency(product.price),
              product.status === 'ACTIVE' ? L.active : L.inactive,
            ])}
          />
        </Panel>
      </div>
    </DetailShell>
  )
}

export function ExpensesDetailPage() {
  const { user, token } = useAuth()
  const range = useMemo(defaultRange, [])
  const [expenses, setExpenses] = useState<ExpenseDto[]>([])
  const [allExpenses, setAllExpenses] = useState<ExpenseDto[]>([])
  const [revenueExpense, setRevenueExpense] = useState<RevenueExpenseData[]>([])
  const [category, setCategory] = useState<ExpenseCategory | ''>('')
  const [form, setForm] = useState<CreateExpenseDto>({
    storeId: '',
    category: 'MISC',
    amount: 0,
    description: '',
    expenseDate: formatDate(new Date()),
  })

  const loadExpenses = async () => {
    if (!token || !user?.storeId) return
    const params = new URLSearchParams({ storeId: user.storeId, from: range.from, to: range.to })
    if (category) params.set('category', category)
    const response = await fetch(`${API_URL}/expenses?${params}`, { headers: authHeaders(token) })
    if (response.ok) setExpenses(await response.json())
  }

  const loadExpenseAnalysis = async () => {
    if (!token || !user?.storeId) return
    const params = buildDashboardParams(range, user.storeId)
    const expenseParams = new URLSearchParams({ storeId: user.storeId, from: range.from, to: range.to })
    const [expensesResponse, revenueExpenseResponse] = await Promise.all([
      fetch(`${API_URL}/expenses?${expenseParams}`, { headers: authHeaders(token) }),
      fetch(`${API_URL}/dashboard/revenue-expense?${params}`, { headers: authHeaders(token) }),
    ])
    if (expensesResponse.ok) setAllExpenses(await expensesResponse.json())
    if (revenueExpenseResponse.ok) setRevenueExpense(await revenueExpenseResponse.json())
  }

  useEffect(() => {
    setForm((current) => ({ ...current, storeId: user?.storeId || '' }))
  }, [user?.storeId])

  useEffect(() => {
    loadExpenses()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, token, user?.storeId])

  useEffect(() => {
    loadExpenseAnalysis()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, user?.storeId])

  const createExpense = async (event: FormEvent) => {
    event.preventDefault()
    if (!token || !user?.storeId) return
    const response = await fetch(`${API_URL}/expenses`, {
      method: 'POST',
      headers: { ...authHeaders(token), 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, storeId: user.storeId, amount: Number(form.amount) }),
    })
    if (response.ok) {
      setForm({ storeId: user.storeId, category: 'MISC', amount: 0, description: '', expenseDate: formatDate(new Date()) })
      loadExpenses()
      loadExpenseAnalysis()
    }
  }

  const removeExpense = async (id: string) => {
    if (!token) return
    const response = await fetch(`${API_URL}/expenses/${id}`, {
      method: 'DELETE',
      headers: authHeaders(token),
    })
    if (response.ok) {
      loadExpenses()
      loadExpenseAnalysis()
    }
  }

  const expenseAnalysis = useMemo(() => {
    const totalExpense = allExpenses.reduce((sum, expense) => sum + expense.amount, 0)
    const totalRevenue = revenueExpense.reduce((sum, day) => sum + day.revenue, 0)
    const dayCount = getDayCount(range.from, range.to)
    const averageDailyExpense = dayCount > 0 ? totalExpense / dayCount : 0
    const expenseRate = totalRevenue > 0 ? (totalExpense / totalRevenue) * 100 : 0
    const estimatedNetProfit = totalRevenue - totalExpense
    const netCashChange = totalRevenue - totalExpense

    const categoryMap = new Map<string, { category: ExpenseCategory; categoryLabel: string; amount: number }>()
    allExpenses.forEach((expense) => {
      const current = categoryMap.get(expense.category) || {
        category: expense.category,
        categoryLabel: expense.categoryLabel,
        amount: 0,
      }
      categoryMap.set(expense.category, { ...current, amount: current.amount + expense.amount })
    })
    const categoryRanking = Array.from(categoryMap.values()).sort((a, b) => b.amount - a.amount)
    const topCategory = categoryRanking[0]
    const dailyExpenses = revenueExpense.map((day) => ({
      date: day.date,
      expense: day.expense,
      revenue: day.revenue,
    }))
    const highExpenseThreshold = averageDailyExpense * 2
    const highExpenseDays =
      averageDailyExpense > 0
        ? dailyExpenses.filter((day) => day.expense > highExpenseThreshold)
        : []

    return {
      totalExpense,
      totalRevenue,
      averageDailyExpense,
      expenseRate,
      estimatedNetProfit,
      netCashChange,
      categoryRanking,
      topCategory,
      dailyExpenses,
      highExpenseThreshold,
      highExpenseDays,
    }
  }, [allExpenses, range.from, range.to, revenueExpense])

  return (
    <DetailShell title={L.expenseDetail}>
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <MetricPanel
          title={L.totalExpense}
          value={formatCurrency(expenseAnalysis.totalExpense)}
          formula={'\u5340\u9593\u7e3d\u652f\u51fa = \u9078\u5b9a\u671f\u9593\u5167\u6240\u6709\u652f\u51fa\u52a0\u7e3d'}
        />
        <MetricPanel
          title={L.netCashChange}
          value={formatSignedCurrency(expenseAnalysis.netCashChange)}
          formula={'\u5340\u9593\u6de8\u73fe\u91d1\u8b8a\u5316 = \u5340\u9593\u71df\u6536 - \u5340\u9593\u652f\u51fa'}
        />
        <MetricPanel
          title={L.expenseRate}
          value={formatPercent(expenseAnalysis.expenseRate)}
          formula={'\u652f\u51fa\u7387 = \u5340\u9593\u7e3d\u652f\u51fa / \u5340\u9593\u7e3d\u71df\u6536 * 100%'}
        />
        <MetricPanel
          title={L.estimatedNetProfit}
          value={formatCurrency(expenseAnalysis.estimatedNetProfit)}
          formula={'\u9810\u4f30\u6de8\u5229 = \u5340\u9593\u71df\u6536 - \u5340\u9593\u652f\u51fa'}
        />
        <MetricPanel
          title={L.maxExpenseCategory}
          value={expenseAnalysis.topCategory?.categoryLabel || '-'}
          formula={'\u6700\u5927\u652f\u51fa\u985e\u5225 = \u5404\u652f\u51fa\u985e\u5225\u4e2d\u652f\u51fa\u91d1\u984d\u6700\u9ad8\u8005'}
        />
      </section>
      <p className="mt-3 text-xs leading-5 text-slate-500">{L.cashFlowNote}</p>

      <section className="mt-6 grid gap-6 xl:grid-cols-2">
        <Panel title={L.expenseCategoryRanking}>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={expenseAnalysis.categoryRanking} layout="vertical" margin={{ left: 18, right: 12 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" tick={{ fontSize: 12 }} tickFormatter={(value) => `${Number(value) / 1000}k`} />
                <YAxis type="category" dataKey="categoryLabel" width={110} tick={{ fontSize: 12 }} />
                <Tooltip formatter={(value) => [formatCurrency(Number(value)), L.expense]} />
                <Bar dataKey="amount" fill="#dc2626" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel title={L.dailyExpenseTrend}>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={expenseAnalysis.dailyExpenses}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} tickFormatter={formatShortDate} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  labelFormatter={formatFullDate}
                  formatter={(value) => [formatCurrency(Number(value)), L.expense]}
                />
                <ReferenceLine
                  y={expenseAnalysis.averageDailyExpense}
                  stroke="#64748b"
                  strokeDasharray="4 4"
                  label={{ value: L.averageReference, position: 'insideTopRight', fill: '#475569', fontSize: 12 }}
                />
                <Bar dataKey="expense" fill="#dc2626" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-2">
        <Panel title={L.revenueExpenseComparison}>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueExpense}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} tickFormatter={formatShortDate} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  labelFormatter={formatFullDate}
                  formatter={(value, name) => [
                    formatCurrency(Number(value)),
                    metricLabels[String(name)] || String(name),
                  ]}
                />
                <Bar dataKey="revenue" fill="#2563eb" radius={[6, 6, 0, 0]} />
                <Bar dataKey="expense" fill="#dc2626" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel title={L.highExpenseDays}>
          <SimpleTable
            headers={[L.date, L.expense, L.formula]}
            emphasizeFirstColumn
            formulaColumnIndex={2}
            rows={
              expenseAnalysis.highExpenseDays.length > 0
                ? expenseAnalysis.highExpenseDays.map((day) => [
                    formatFullDate(day.date),
                    formatCurrency(day.expense),
                    `\u9ad8\u652f\u51fa\u65e5 = \u6bcf\u65e5\u652f\u51fa > \u5e73\u5747\u6bcf\u65e5\u652f\u51fa * 2 (${formatCurrency(expenseAnalysis.highExpenseThreshold)})`,
                  ])
                : [[L.noHighExpenseDays, '', '\u9ad8\u652f\u51fa\u65e5 = \u6bcf\u65e5\u652f\u51fa > \u5e73\u5747\u6bcf\u65e5\u652f\u51fa * 2']]
            }
          />
        </Panel>
      </section>

      <section className="mt-6">
        <Panel title={L.expenseAnalysisSummary}>
          <SimpleTable
            headers={['\u6307\u6a19', '\u6578\u503c', L.formula]}
            emphasizeFirstColumn
            formulaColumnIndex={2}
            rows={[
              [
                L.averageDailyExpense,
                formatCurrency(expenseAnalysis.averageDailyExpense),
                '\u5e73\u5747\u6bcf\u65e5\u652f\u51fa = \u5340\u9593\u7e3d\u652f\u51fa / \u5340\u9593\u5929\u6578',
              ],
              [
                L.totalRevenue,
                formatCurrency(expenseAnalysis.totalRevenue),
                '\u5340\u9593\u7e3d\u71df\u6536 = \u9078\u5b9a\u671f\u9593\u5167\u6bcf\u65e5\u71df\u6536\u52a0\u7e3d',
              ],
              [
                L.maxExpenseCategory,
                expenseAnalysis.topCategory
                  ? `${expenseAnalysis.topCategory.categoryLabel} ${formatCurrency(expenseAnalysis.topCategory.amount)}`
                  : '-',
                '\u6700\u5927\u652f\u51fa\u985e\u5225 = \u5404\u652f\u51fa\u985e\u5225\u4e2d\u652f\u51fa\u91d1\u984d\u6700\u9ad8\u8005',
              ],
            ]}
          />
        </Panel>
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-[380px_minmax(0,1fr)]">
        <Panel title={L.createExpense}>
          <form onSubmit={createExpense} className="space-y-4">
            <select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value as ExpenseCategory })} className="h-10 w-full rounded-md border border-slate-300 px-3 text-sm">
              {expenseCategories.map((item) => (
                <option key={item} value={item}>{expenseCategoryLabels[item]}</option>
              ))}
            </select>
            <input type="number" min="0" value={form.amount} onChange={(event) => setForm({ ...form, amount: Number(event.target.value) })} className="h-10 w-full rounded-md border border-slate-300 px-3 text-sm" />
            <input type="date" value={form.expenseDate} onChange={(event) => setForm({ ...form, expenseDate: event.target.value })} className="h-10 w-full rounded-md border border-slate-300 px-3 text-sm" />
            <input value={form.description || ''} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder={L.description} className="h-10 w-full rounded-md border border-slate-300 px-3 text-sm" />
            <button className="h-10 w-full rounded-md bg-slate-950 px-3 text-sm font-medium text-white hover:bg-slate-800">{L.addExpense}</button>
          </form>
        </Panel>
        <Panel title={L.expenseHistory}>
          <div className="mb-4 flex items-center gap-3">
            <select value={category} onChange={(event) => setCategory(event.target.value as ExpenseCategory | '')} className="h-10 rounded-md border border-slate-300 px-3 text-sm">
              <option value="">{L.allCategories}</option>
              {expenseCategories.map((item) => (
                <option key={item} value={item}>{expenseCategoryLabels[item]}</option>
              ))}
            </select>
          </div>
          <SimpleTable
            headers={[L.date, L.category, L.amount, L.description, '']}
            rows={expenses.map((expense) => [
              formatDate(new Date(expense.expenseDate)),
              expense.categoryLabel,
              formatCurrency(expense.amount),
              expense.description || '',
              <button key={expense.id} onClick={() => removeExpense(expense.id)} className="text-sm font-medium text-red-700 hover:text-red-900">{L.delete}</button>,
            ])}
          />
        </Panel>
      </section>
    </DetailShell>
  )
}

export function ImportsDetailPage() {
  const { user, token } = useAuth()
  const [imports, setImports] = useState<PosImportDto[]>([])
  const [fileName, setFileName] = useState('POS\u539f\u59cb\u8cc7\u6599.csv')
  const [fileType, setFileType] = useState('text/csv')

  const loadImports = async () => {
    if (!token || !user?.storeId) return
    const response = await fetch(`${API_URL}/pos-imports/store/${user.storeId}`, { headers: authHeaders(token) })
    if (response.ok) setImports(await response.json())
  }

  useEffect(() => {
    loadImports()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, user?.storeId])

  const reserveImport = async (event: FormEvent) => {
    event.preventDefault()
    if (!token || !user?.storeId) return
    const response = await fetch(`${API_URL}/pos-imports`, {
      method: 'POST',
      headers: { ...authHeaders(token), 'Content-Type': 'application/json' },
      body: JSON.stringify({ storeId: user.storeId, fileName, fileType }),
    })
    if (response.ok) loadImports()
  }

  return (
    <DetailShell title={L.importDetail}>
      <section className="grid gap-6 xl:grid-cols-[380px_minmax(0,1fr)]">
        <Panel title={L.posPlaceholder}>
          <form onSubmit={reserveImport} className="space-y-4">
            <input value={fileName} onChange={(event) => setFileName(event.target.value)} className="h-10 w-full rounded-md border border-slate-300 px-3 text-sm" />
            <input value={fileType} onChange={(event) => setFileType(event.target.value)} className="h-10 w-full rounded-md border border-slate-300 px-3 text-sm" />
            <button className="h-10 w-full rounded-md bg-slate-950 px-3 text-sm font-medium text-white hover:bg-slate-800">{L.createImport}</button>
          </form>
          <p className="mt-4 text-sm text-slate-600">{L.importNote}</p>
        </Panel>
        <Panel title={L.importHistory}>
          <SimpleTable
            headers={[L.file, L.type, L.status, L.uploaded]}
            rows={imports.map((item) => [
              item.fileName,
              item.fileType,
              importStatusLabels[item.importStatus] || item.importStatus,
              formatDate(new Date(item.uploadedAt)),
            ])}
          />
        </Panel>
      </section>
    </DetailShell>
  )
}

function MetricPanel({
  title,
  value,
  formula,
}: {
  title: string
  value: string
  formula: string
}) {
  return (
    <section className="rounded-md border border-slate-200 bg-white p-5">
      <p className="text-sm font-semibold text-slate-950">{title}</p>
      <p className="mt-3 min-h-9 text-3xl font-semibold text-slate-950">{value}</p>
      <p className="mt-3 text-xs italic leading-5 text-slate-500">{formula}</p>
    </section>
  )
}

function SimpleTable({
  headers,
  rows,
  emphasizeFirstColumn = false,
  formulaColumnIndex,
}: {
  headers: string[]
  rows: Array<Array<React.ReactNode>>
  emphasizeFirstColumn?: boolean
  formulaColumnIndex?: number
}) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead>
          <tr>
            {headers.map((header) => (
              <th key={header} className="whitespace-nowrap px-3 py-2 text-left font-semibold text-slate-600">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.length === 0 && (
            <tr>
              <td colSpan={headers.length} className="px-3 py-4 text-slate-500">
                {L.noData}
              </td>
            </tr>
          )}
          {rows.map((row, index) => (
            <tr key={index}>
              {row.map((cell, cellIndex) => (
                <td
                  key={cellIndex}
                  className={[
                    'max-w-[360px] px-3 py-2 text-slate-800',
                    emphasizeFirstColumn && cellIndex === 0 ? 'font-semibold' : '',
                    formulaColumnIndex === cellIndex ? 'italic text-slate-500' : '',
                  ].join(' ')}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
