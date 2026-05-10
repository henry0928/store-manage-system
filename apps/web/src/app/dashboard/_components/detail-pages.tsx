'use client'

import Link from 'next/link'
import { FormEvent, useEffect, useMemo, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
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

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('zh-TW', {
    style: 'currency',
    currency: 'TWD',
    maximumFractionDigits: 0,
  }).format(value)

const formatDate = (date: Date) => date.toISOString().split('T')[0]

function defaultRange() {
  const to = new Date()
  const from = new Date()
  from.setDate(to.getDate() - 29)
  return { from: formatDate(from), to: formatDate(to), days: '30' }
}

function authHeaders(token: string) {
  return { Authorization: `Bearer ${token}` }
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
              <p className="text-xs text-slate-500">Operational drill-down</p>
            </div>
            <Link href="/dashboard" className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
              Dashboard
            </Link>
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

function useDashboardParams() {
  const range = useMemo(defaultRange, [])
  return new URLSearchParams(range)
}

export function RevenueDetailPage() {
  const { user, token } = useAuth()
  const params = useDashboardParams()
  const [trend, setTrend] = useState<RevenueTrendData[]>([])
  const [revenueExpense, setRevenueExpense] = useState<RevenueExpenseData[]>([])

  useEffect(() => {
    if (!token || !user?.storeId) return
    params.set('storeId', user.storeId)
    Promise.all([
      fetch(`${API_URL}/dashboard/revenue-trend?${params}`, { headers: authHeaders(token) }),
      fetch(`${API_URL}/dashboard/revenue-expense?${params}`, { headers: authHeaders(token) }),
    ]).then(async ([trendResponse, revenueExpenseResponse]) => {
      if (trendResponse.ok) setTrend(await trendResponse.json())
      if (revenueExpenseResponse.ok) setRevenueExpense(await revenueExpenseResponse.json())
    })
  }, [params, token, user?.storeId])

  const weeklyRevenue = trend.reduce((sum, day) => sum + day.revenue, 0)
  const monthlyRevenue = weeklyRevenue
  const firstRevenue = trend.find((day) => day.revenue > 0)?.revenue || 0
  const lastRevenue = [...trend].reverse().find((day) => day.revenue > 0)?.revenue || 0
  const growth = firstRevenue > 0 ? Math.round(((lastRevenue - firstRevenue) / firstRevenue) * 100) : 0

  return (
    <DetailShell title="Revenue Detail">
      <section className="grid gap-4 md:grid-cols-3">
        <Panel title="30-Day Revenue">{formatCurrency(monthlyRevenue)}</Panel>
        <Panel title="Latest Active Day">{formatCurrency(lastRevenue)}</Panel>
        <Panel title="Revenue Growth">{growth}%</Panel>
      </section>
      <section className="mt-6 grid gap-6 xl:grid-cols-2">
        <Panel title="Daily Revenue">
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                <Line type="monotone" dataKey="revenue" stroke="#2563eb" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel title="Revenue And Expense">
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueExpense}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                <Bar dataKey="revenue" fill="#2563eb" />
                <Bar dataKey="expense" fill="#dc2626" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </section>
    </DetailShell>
  )
}

export function OrdersDetailPage() {
  const { user, token } = useAuth()
  const params = useDashboardParams()
  const [orders, setOrders] = useState<OrderDto[]>([])
  const [payments, setPayments] = useState<PaymentMethodData[]>([])
  const [hours, setHours] = useState<HourlySalesData[]>([])

  useEffect(() => {
    if (!token || !user?.storeId) return
    params.set('storeId', user.storeId)
    Promise.all([
      fetch(`${API_URL}/orders/store/${user.storeId}`, { headers: authHeaders(token) }),
      fetch(`${API_URL}/dashboard/payment-methods?${params}`, { headers: authHeaders(token) }),
      fetch(`${API_URL}/dashboard/hourly-sales?${params}`, { headers: authHeaders(token) }),
    ]).then(async ([ordersResponse, paymentsResponse, hoursResponse]) => {
      if (ordersResponse.ok) setOrders(await ordersResponse.json())
      if (paymentsResponse.ok) setPayments(await paymentsResponse.json())
      if (hoursResponse.ok) setHours(await hoursResponse.json())
    })
  }, [params, token, user?.storeId])

  return (
    <DetailShell title="Order Detail">
      <section className="grid gap-6 xl:grid-cols-2">
        <Panel title="Payment Methods">
          <SimpleTable
            headers={['Method', 'Orders', 'Revenue']}
            rows={payments.map((item) => [item.method, item.count, formatCurrency(item.revenue)])}
          />
        </Panel>
        <Panel title="Peak Sales Hours">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={hours.filter((hour) => hour.orders > 0)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="hour" tickFormatter={(hour) => `${hour}:00`} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="orders" fill="#f59e0b" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </section>
      <div className="mt-6">
        <Panel title="Order List">
          <SimpleTable
            headers={['Order', 'Status', 'Payment', 'Amount', 'Items']}
            rows={orders.map((order) => [
              order.orderNumber,
              order.status,
              order.paymentMethod,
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
  const params = useDashboardParams()
  const [products, setProducts] = useState<ProductDto[]>([])
  const [ranking, setRanking] = useState<ProductRankingData[]>([])

  useEffect(() => {
    if (!token || !user?.storeId) return
    params.set('storeId', user.storeId)
    Promise.all([
      fetch(`${API_URL}/products/store/${user.storeId}`, { headers: authHeaders(token) }),
      fetch(`${API_URL}/dashboard/product-ranking?${params}`, { headers: authHeaders(token) }),
    ]).then(async ([productsResponse, rankingResponse]) => {
      if (productsResponse.ok) setProducts(await productsResponse.json())
      if (rankingResponse.ok) setRanking(await rankingResponse.json())
    })
  }, [params, token, user?.storeId])

  return (
    <DetailShell title="Product Detail">
      <section className="grid gap-6 xl:grid-cols-2">
        <Panel title="Product Sales Ranking">
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ranking} layout="vertical" margin={{ left: 24 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" />
                <YAxis type="category" dataKey="productName" width={120} />
                <Tooltip />
                <Bar dataKey="quantity" fill="#16a34a" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel title="Revenue Contribution">
          <SimpleTable
            headers={['Product', 'Quantity', 'Revenue']}
            rows={ranking.map((item) => [item.productName, item.quantity, formatCurrency(item.revenue)])}
          />
        </Panel>
      </section>
      <div className="mt-6">
        <Panel title="Product Catalog">
          <SimpleTable
            headers={['Product', 'Category', 'Price', 'Status']}
            rows={products.map((product) => [
              product.name,
              product.category || '',
              formatCurrency(product.price),
              product.status,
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

  useEffect(() => {
    setForm((current) => ({ ...current, storeId: user?.storeId || '' }))
  }, [user?.storeId])

  useEffect(() => {
    loadExpenses()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, token, user?.storeId])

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
    }
  }

  const removeExpense = async (id: string) => {
    if (!token) return
    const response = await fetch(`${API_URL}/expenses/${id}`, {
      method: 'DELETE',
      headers: authHeaders(token),
    })
    if (response.ok) loadExpenses()
  }

  return (
    <DetailShell title="Expense Detail">
      <section className="grid gap-6 xl:grid-cols-[380px_minmax(0,1fr)]">
        <Panel title="Create Manual Expense">
          <form onSubmit={createExpense} className="space-y-4">
            <select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value as ExpenseCategory })} className="h-10 w-full rounded-md border border-slate-300 px-3 text-sm">
              {expenseCategories.map((item) => (
                <option key={item} value={item}>{expenseCategoryLabels[item]}</option>
              ))}
            </select>
            <input type="number" min="0" value={form.amount} onChange={(event) => setForm({ ...form, amount: Number(event.target.value) })} className="h-10 w-full rounded-md border border-slate-300 px-3 text-sm" />
            <input type="date" value={form.expenseDate} onChange={(event) => setForm({ ...form, expenseDate: event.target.value })} className="h-10 w-full rounded-md border border-slate-300 px-3 text-sm" />
            <input value={form.description || ''} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Description" className="h-10 w-full rounded-md border border-slate-300 px-3 text-sm" />
            <button className="h-10 w-full rounded-md bg-slate-950 px-3 text-sm font-medium text-white hover:bg-slate-800">Create Expense</button>
          </form>
        </Panel>
        <Panel title="Expense History">
          <div className="mb-4 flex items-center gap-3">
            <select value={category} onChange={(event) => setCategory(event.target.value as ExpenseCategory | '')} className="h-10 rounded-md border border-slate-300 px-3 text-sm">
              <option value="">All categories</option>
              {expenseCategories.map((item) => (
                <option key={item} value={item}>{expenseCategoryLabels[item]}</option>
              ))}
            </select>
          </div>
          <SimpleTable
            headers={['Date', 'Category', 'Amount', 'Description', '']}
            rows={expenses.map((expense) => [
              formatDate(new Date(expense.expenseDate)),
              expense.categoryLabel,
              formatCurrency(expense.amount),
              expense.description || '',
              <button key={expense.id} onClick={() => removeExpense(expense.id)} className="text-sm font-medium text-red-700 hover:text-red-900">Delete</button>,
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
  const [fileName, setFileName] = useState('pos-raw-upload.csv')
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
    <DetailShell title="Import Detail">
      <section className="grid gap-6 xl:grid-cols-[380px_minmax(0,1fr)]">
        <Panel title="POS Raw Data Upload Placeholder">
          <form onSubmit={reserveImport} className="space-y-4">
            <input value={fileName} onChange={(event) => setFileName(event.target.value)} className="h-10 w-full rounded-md border border-slate-300 px-3 text-sm" />
            <input value={fileType} onChange={(event) => setFileType(event.target.value)} className="h-10 w-full rounded-md border border-slate-300 px-3 text-sm" />
            <button className="h-10 w-full rounded-md bg-slate-950 px-3 text-sm font-medium text-white hover:bg-slate-800">Reserve Import</button>
          </form>
          <p className="mt-4 text-sm text-slate-600">
            Upload is reserved only. Parsing, preview, confirm, and commit remain future workflow steps.
          </p>
        </Panel>
        <Panel title="Import History Placeholder">
          <SimpleTable
            headers={['File', 'Type', 'Status', 'Uploaded']}
            rows={imports.map((item) => [
              item.fileName,
              item.fileType,
              item.importStatus,
              formatDate(new Date(item.uploadedAt)),
            ])}
          />
        </Panel>
      </section>
    </DetailShell>
  )
}

function SimpleTable({
  headers,
  rows,
}: {
  headers: string[]
  rows: Array<Array<React.ReactNode>>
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
                No data in the current range.
              </td>
            </tr>
          )}
          {rows.map((row, index) => (
            <tr key={index}>
              {row.map((cell, cellIndex) => (
                <td key={cellIndex} className="max-w-[360px] px-3 py-2 text-slate-800">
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
