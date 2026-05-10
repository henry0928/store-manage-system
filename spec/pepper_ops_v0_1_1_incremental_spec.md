# Pepper Ops System — Incremental Spec v0.1.1

## Owner Dashboard + Expense Categories + Product Seeds + POS Import Reservation

---

## 1. Overview

This incremental update adds:

```txt
Owner Summary Dashboard
Expense Visualization
Dashboard Drill-down Structure
Initial Product Seed Data
Initial Expense Categories
POS Raw Data Import Reservation
```

The purpose is to:

```txt
Improve operational visibility
Improve investor presentation quality
Prepare future POS data integration
Add real current product and expense assumptions
```

---

## 2. Current Product Items

The following products are the current known selling items and should be added as initial seed data.

```txt
豬肉口味胡椒餅    60
牛肉口味胡椒餅    70
泡菜豬肉          70
起司豬肉          80
起司牛肉          80
```

Recommended seed structure:

```txt
Product
- name
- category
- price
- status
```

Suggested category:

```txt
胡椒餅
```

Initial product seed table:

| Product Name | Price | Category | Status |
|---|---:|---|---|
| 豬肉口味胡椒餅 | 60 | 胡椒餅 | ACTIVE |
| 牛肉口味胡椒餅 | 70 | 胡椒餅 | ACTIVE |
| 泡菜豬肉 | 70 | 胡椒餅 | ACTIVE |
| 起司豬肉 | 80 | 胡椒餅 | ACTIVE |
| 起司牛肉 | 80 | 胡椒餅 | ACTIVE |

Implementation note:

```txt
These should be treated as seed data for the first store.
Do not hardcode them directly into frontend components.
Products should still come from the Product database table.
```

---

## 3. Current Known Expense Categories

The following expense categories are known and should be supported in v0.1.1.

```txt
雜項
炭
麵粉
肉款
房租
水電
人事成本
```

Recommended expense category enum or seed data:

```txt
MISC
CHARCOAL
FLOUR
MEAT
RENT
UTILITIES
LABOR
```

Display mapping:

| Internal Value | Display Name |
|---|---|
| MISC | 雜項 |
| CHARCOAL | 炭 |
| FLOUR | 麵粉 |
| MEAT | 肉款 |
| RENT | 房租 |
| UTILITIES | 水電 |
| LABOR | 人事成本 |

Implementation note:

```txt
For v0.1.1, expense categories can be implemented as an enum or as seeded database rows.
If future flexibility is important, prefer database seed rows over a fixed enum.
```

---

## 4. Dashboard Design Direction

Dashboard should follow:

```txt
Summary First
Detail On Demand
```

Owner should first see high-level operational summaries.

Detailed data should be accessible through drill-down interactions.

---

## 5. Owner Dashboard Layout

### Top Section

```txt
Store Selector
Date Range Selector
- Today
- This Week
- This Month
- Custom Range
```

---

### KPI Summary Cards

Required cards:

```txt
Revenue
Order Count
Total Item Quantity
Average Order Value
Total Expense
Estimated Net Profit
```

Metric definitions:

```txt
Revenue = Sum of completed orders in selected date range
Order Count = Count of completed orders in selected date range
Total Item Quantity = Sum of OrderItem.quantity in selected date range
Average Order Value = Revenue / Order Count
Total Expense = Sum of expenses in selected date range
Estimated Net Profit = Revenue - Expense
```

Important note:

```txt
Estimated Net Profit is operational estimation only.
It is not formal accounting profit.
```

---

## 6. Main Visualization Area

### 6.1 Daily Revenue Trend

Recommended chart:

```txt
Line Chart
```

Display:

```txt
X-axis = Date
Y-axis = Revenue
```

Purpose:

```txt
Identify revenue trend
Identify peak days
Identify abnormal drops
Understand weekly/monthly performance
```

---

### 6.2 Revenue vs Expense

Recommended chart:

```txt
Bar Chart
```

Display:

```txt
Revenue vs Expense per day
```

Purpose:

```txt
Operational profitability visibility
Expense anomaly visibility
```

---

## 7. Secondary Visualization Area

### 7.1 Product Sales Ranking

Recommended chart:

```txt
Bar Chart
```

Display:

```txt
Product name vs quantity sold
```

Purpose:

```txt
Identify best-selling products
Understand product contribution
Show which pepper bun flavors drive sales
```

For the current product set, the chart should support:

```txt
豬肉口味胡椒餅
牛肉口味胡椒餅
泡菜豬肉
起司豬肉
起司牛肉
```

---

### 7.2 Expense Category Distribution

Recommended chart:

```txt
Donut Chart
```

Current expense categories:

```txt
雜項
炭
麵粉
肉款
房租
水電
人事成本
```

Purpose:

```txt
Understand where operational spending is going
Identify whether food material cost, rent, utilities, or labor is becoming too high
```

---

## 8. Dashboard Drill-down Pages

Dashboard should support detail pages.

Required routes:

```txt
/dashboard/revenue
/dashboard/orders
/dashboard/products
/dashboard/expenses
/dashboard/imports
```

Each detail page should provide deeper operational analysis.

### Revenue Detail

```txt
Daily revenue
Weekly revenue
Monthly revenue
Revenue growth
```

### Order Detail

```txt
Order list
Order details
Payment methods
Peak sales hours
```

### Product Detail

```txt
Product sales ranking
Product revenue contribution
Product sales trend
```

### Expense Detail

```txt
Expense list
Expense category breakdown
Daily expense trend
Create manual expense
```

### Import Detail

```txt
POS raw data upload placeholder
Import history placeholder
Parsing status placeholder
```

---

## 9. Expense Management

Expense data source for v0.1.1:

```txt
Manual input
```

Required capabilities:

```txt
Create expense
Categorize expense
View expense history
Filter by date
Filter by category
```

Suggested entity:

```txt
Expense
- id
- store_id
- category
- amount
- description
- expense_date
- created_by
- created_at
- updated_at
```

Recommended APIs:

```txt
POST /expenses
GET /expenses
GET /expenses/:id
PATCH /expenses/:id
DELETE /expenses/:id
```

Dashboard APIs should include expenses:

```txt
GET /dashboard/summary?storeId=&from=&to=
GET /dashboard/revenue-expense?storeId=&from=&to=
GET /dashboard/expense-categories?storeId=&from=&to=
```

---

## 10. POS Raw Data Import Reservation

POS raw data parsing rules are not defined in this version.

Reason:

```txt
Actual POS raw data format is not yet available.
```

This version only reserves architecture and workflow.

### Reserved Frontend Page

```txt
/pos-imports
or
/dashboard/imports
```

### Reserved Backend Module

```txt
PosImportModule
```

### Reserved Database Entity

```txt
PosImport
- id
- store_id
- file_name
- file_type
- import_status
- uploaded_by
- uploaded_at
```

### Reserved Workflow

```txt
Upload
    ↓
Store raw file
    ↓
Parse
    ↓
Preview
    ↓
Confirm
    ↓
Commit into Orders / OrderItems
```

Important rule:

```txt
Upload must not directly modify business tables.
```

Use:

```txt
Upload → Parse → Preview → Confirm → Commit
```

---

## 11. UI / UX Direction

Dashboard style direction:

```txt
Modern
Clean
Investor-readable
Business-oriented
High data clarity
```

Avoid:

```txt
Overcrowded charts
Complex admin appearance
Too much information on first screen
```

Owner should see summary first, then open detail pages when needed.

---

## 12. Codex Implementation Notes

This incremental spec should:

```txt
Extend existing functionality
Avoid breaking existing modules
Avoid rewriting stable architecture
Maintain modular consistency
```

Recommended implementation order:

```txt
1. Add product seed data
2. Add expense category support
3. Add Expense entity and CRUD
4. Add KPI summary cards
5. Add daily revenue trend chart
6. Add revenue vs expense chart
7. Add product sales ranking chart
8. Add expense category donut chart
9. Add dashboard drill-down routes
10. Add POS import placeholder module/page
```

---

## 13. Out of Scope

Out of scope for v0.1.1:

```txt
Real POS parsing logic
Automatic accounting
Payroll system
Advanced analytics
AI forecasting
Inventory auto-deduction
Supplier management
```

These will be defined in future incremental specs.
