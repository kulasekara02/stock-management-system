# Stock Management System - Dashboard Design

## 1. ADMIN DASHBOARD

### Layout
```
┌─────────────────────────────────────────────────────────────────┐
│  HEADER: Welcome back, [User Name]              [Notifications] │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐           │
│  │  TOTAL  │  │  TOTAL  │  │   LOW   │  │ PENDING │           │
│  │  ITEMS  │  │  VALUE  │  │  STOCK  │  │APPROVALS│           │
│  │  1,250  │  │ $2.5M   │  │   25    │  │   12    │           │
│  └─────────┘  └─────────┘  └─────────┘  └─────────┘           │
│                                                                 │
│  ┌────────────────────────────────┐  ┌────────────────────────┐│
│  │     STOCK VALUE BY WAREHOUSE   │  │   MOVEMENTS (30 DAYS)  ││
│  │                                │  │                        ││
│  │    [Pie Chart]                 │  │    [Line Chart]        ││
│  │    - Main WH: 60%              │  │    IN / OUT trend      ││
│  │    - Shop 1:  25%              │  │                        ││
│  │    - Shop 2:  15%              │  │                        ││
│  │                                │  │                        ││
│  └────────────────────────────────┘  └────────────────────────┘│
│                                                                 │
│  ┌────────────────────────────────┐  ┌────────────────────────┐│
│  │      TOP MOVING ITEMS          │  │     LOW STOCK ALERT    ││
│  │  ┌──────┬──────────┬───────┐  │  │  ┌──────┬──────┬─────┐ ││
│  │  │ SKU  │ Name     │ Moves │  │  │  │ Item │ Stock│ Min │ ││
│  │  ├──────┼──────────┼───────┤  │  │  ├──────┼──────┼─────┤ ││
│  │  │ A001 │ Widget A │  450  │  │  │  │ B003 │   5  │ 100 │ ││
│  │  │ A002 │ Widget B │  380  │  │  │  │ B004 │  12  │  50 │ ││
│  │  │ A003 │ Widget C │  320  │  │  │  │ B005 │   0  │  20 │ ││
│  │  └──────┴──────────┴───────┘  │  │  └──────┴──────┴─────┘ ││
│  └────────────────────────────────┘  └────────────────────────┘│
│                                                                 │
│  ┌──────────────────────────────────────────────────────────────┐
│  │                    RECENT ACTIVITIES                        │
│  │  ┌──────────┬────────────┬──────────────┬──────────────┐   │
│  │  │ Time     │ User       │ Action       │ Details      │   │
│  │  ├──────────┼────────────┼──────────────┼──────────────┤   │
│  │  │ 10:30 AM │ John Doe   │ PO Approved  │ PO-2024-0125│   │
│  │  │ 10:15 AM │ Jane Smith │ Stock In     │ 100 x A001  │   │
│  │  │ 09:45 AM │ Mike Lee   │ SO Created   │ SO-2024-0089│   │
│  │  └──────────┴────────────┴──────────────┴──────────────┘   │
│  └──────────────────────────────────────────────────────────────┘
└─────────────────────────────────────────────────────────────────┘
```

---

## 2. WIDGET SPECIFICATIONS

### 2.1 KPI Cards

#### Total Items
- **Data Source**: `GET /dashboard/summary`
- **Field**: `totalItems`
- **Display**: Number with comma formatting
- **Refresh**: Every 5 minutes

#### Total Stock Value
- **Data Source**: `GET /dashboard/summary`
- **Field**: `totalStockValue`
- **Display**: Currency format ($X.XXM)
- **Trend**: Compare with previous period

#### Low Stock Count
- **Data Source**: `GET /dashboard/summary`
- **Field**: `lowStockCount`
- **Display**: Number with warning color if > 0
- **Click**: Navigate to low stock list

#### Pending Approvals
- **Data Source**: `GET /dashboard/summary`
- **Field**: `pendingPOCount + pendingSOCount`
- **Display**: Badge with count
- **Click**: Navigate to approvals page

---

### 2.2 Stock Value by Warehouse (Pie Chart)

- **Data Source**: `GET /dashboard/stock-value-by-warehouse`
- **Response**:
```json
{
  "data": [
    { "warehouseId": 1, "name": "Main Warehouse", "value": 1500000 },
    { "warehouseId": 2, "name": "Shop 1", "value": 625000 },
    { "warehouseId": 3, "name": "Shop 2", "value": 375000 }
  ]
}
```
- **Chart**: Recharts PieChart
- **Features**:
  - Hover shows value and percentage
  - Click on segment filters other widgets
  - Legend with warehouse names

---

### 2.3 Movements Trend (Line Chart)

- **Data Source**: `GET /dashboard/movements-trend?days=30`
- **Response**:
```json
{
  "data": [
    { "date": "2024-01-01", "in": 150, "out": 120, "transfers": 30 },
    { "date": "2024-01-02", "in": 180, "out": 140, "transfers": 45 }
  ]
}
```
- **Chart**: Recharts LineChart
- **Features**:
  - Multiple lines (IN, OUT, TRANSFER)
  - Tooltip with date and values
  - Toggleable legend
  - Date range selector (7/30/90 days)

---

### 2.4 Top Moving Items (Table)

- **Data Source**: `GET /dashboard/top-moving-items?limit=10`
- **Response**:
```json
{
  "data": [
    { "itemId": 1, "sku": "A001", "name": "Widget A", "movements": 450 },
    { "itemId": 2, "sku": "A002", "name": "Widget B", "movements": 380 }
  ]
}
```
- **Features**:
  - Click row to view item details
  - Sort by movement count
  - Period selector (day/week/month)

---

### 2.5 Low Stock Alerts (Table)

- **Data Source**: `GET /dashboard/low-stock-items?limit=10`
- **Response**:
```json
{
  "data": [
    {
      "itemId": 3,
      "sku": "B003",
      "name": "Gadget C",
      "currentStock": 5,
      "minStock": 100,
      "warehouseId": 1,
      "warehouseName": "Main Warehouse"
    }
  ]
}
```
- **Features**:
  - Color coding by severity
  - Quick action: Create PO
  - Filter by warehouse
  - Click to view item

---

### 2.6 Expiring Items (Table)

- **Data Source**: `GET /dashboard/expiring-items?days=30`
- **Response**:
```json
{
  "data": [
    {
      "itemId": 5,
      "sku": "C005",
      "name": "Perishable E",
      "batchNumber": "BATCH-001",
      "quantity": 50,
      "expiryDate": "2024-02-15",
      "daysUntilExpiry": 10
    }
  ]
}
```
- **Features**:
  - Color by urgency (red < 7 days, yellow < 30 days)
  - Quick action: Create adjustment
  - Sort by expiry date

---

### 2.7 Recent Activities (Activity Feed)

- **Data Source**: `GET /dashboard/recent-activities?limit=20`
- **Response**:
```json
{
  "data": [
    {
      "id": 1,
      "timestamp": "2024-01-15T10:30:00Z",
      "userId": 5,
      "userName": "John Doe",
      "action": "PO_APPROVED",
      "entityType": "PURCHASE_ORDER",
      "entityId": 125,
      "entityRef": "PO-2024-0125",
      "details": "Approved purchase order for Supplier ABC"
    }
  ]
}
```
- **Features**:
  - Real-time updates (WebSocket)
  - Click to navigate to entity
  - Filter by action type
  - Load more pagination

---

## 3. MANAGER DASHBOARD VARIATIONS

- Only shows data for assigned warehouses
- Additional widget: My Pending Approvals
- Focus on operational metrics
- Quick action buttons for common tasks

---

## 4. STAFF DASHBOARD VARIATIONS

- Simplified view with assigned tasks
- Pending receives/dispatches
- Quick stock lookup
- No approval widgets

---

## 5. REFRESH STRATEGY

| Widget | Refresh Interval | Real-time |
|--------|-----------------|-----------|
| KPI Cards | 5 minutes | No |
| Stock Value Chart | 15 minutes | No |
| Movement Trend | 15 minutes | No |
| Low Stock Alerts | 5 minutes | Yes (on stock change) |
| Expiring Items | 1 hour | No |
| Recent Activities | - | Yes (WebSocket) |

---

## 6. RESPONSIVE DESIGN

### Desktop (>1200px)
- 4 KPI cards in row
- 2x2 chart grid
- Full tables visible

### Tablet (768-1200px)
- 2 KPI cards per row
- Single column charts
- Scrollable tables

### Mobile (<768px)
- Stacked KPI cards
- Swipeable charts
- Collapsible tables
