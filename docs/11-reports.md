# Stock Management System - Reports

## 1. STOCK ON HAND REPORT

### Purpose
Show current stock quantities across warehouses.

### Filters
- Warehouse (multi-select)
- Category (multi-select)
- Item status
- As-of date

### Columns
- SKU
- Item Name
- Category
- Unit
- Warehouse
- Quantity
- Reserved
- Available
- Min Level
- Max Level
- Status (Normal / Low / Overstock)

### Export Formats
- CSV, Excel (XLSX), PDF

### Generation
- Python analytics service
- Query stock_levels joined with items, categories, warehouses
- Calculate status based on min/max levels

---

## 2. STOCK VALUATION REPORT

### Purpose
Calculate total value of inventory.

### Valuation Methods

#### FIFO (First In, First Out)
```sql
-- Value is based on oldest stock costs
SELECT
    item_id,
    SUM(quantity * unit_cost) as total_value
FROM (
    SELECT
        sm.item_id,
        sm.quantity,
        sm.unit_cost,
        SUM(sm.quantity) OVER (
            PARTITION BY sm.item_id, sm.warehouse_id
            ORDER BY sm.created_at
        ) as running_qty
    FROM stock_movements sm
    WHERE sm.movement_type IN ('IN', 'OPENING', 'TRANSFER_IN', 'RETURN_IN')
) fifo
WHERE running_qty <= (SELECT quantity FROM stock_levels WHERE item_id = fifo.item_id)
GROUP BY item_id;
```

#### Weighted Average Cost
```sql
-- Average cost of all stock
SELECT
    sl.item_id,
    sl.quantity,
    i.cost_price as avg_cost,
    sl.quantity * i.cost_price as total_value
FROM stock_levels sl
JOIN items i ON sl.item_id = i.item_id;
```

#### Standard Cost
- Uses predefined standard cost from item master

### Filters
- Warehouse
- Category
- Valuation method
- As-of date

### Columns
- SKU
- Item Name
- Warehouse
- Quantity
- Unit Cost
- Total Value

### Summary
- Total items
- Total quantity
- Total value

---

## 3. STOCK MOVEMENT REPORT

### Purpose
Detailed log of all inventory movements.

### Filters
- Date range (required)
- Movement type (multi-select)
- Warehouse
- Item
- User

### Columns
- Date/Time
- Movement Type
- SKU
- Item Name
- Warehouse
- Quantity
- Unit Cost
- Total Value
- Reference (PO/SO/Transfer number)
- User
- Notes

### Grouping Options
- By date
- By item
- By warehouse
- By movement type

---

## 4. PURCHASE SUMMARY REPORT

### Purpose
Summarize purchasing activity and supplier performance.

### Filters
- Date range
- Supplier
- Warehouse
- PO status

### Sections

#### Summary
- Total POs
- Total value
- Average lead time
- On-time delivery %

#### By Supplier
- Supplier name
- PO count
- Total value
- Items ordered
- Average lead time
- On-time %

#### By Item
- SKU
- Item name
- Total quantity
- Total value
- Suppliers

---

## 5. SALES SUMMARY REPORT

### Purpose
Summarize sales activity and customer analysis.

### Filters
- Date range
- Customer
- Warehouse
- SO status

### Sections

#### Summary
- Total SOs
- Total revenue
- Average order value
- Fulfillment rate %

#### By Customer
- Customer name
- SO count
- Total revenue
- Items sold
- Payment status

#### By Item
- SKU
- Item name
- Quantity sold
- Revenue
- Margin %

---

## 6. AUDIT TRAIL REPORT

### Purpose
Compliance and security audit logging.

### Filters
- Date range (required)
- User
- Action type
- Entity type

### Columns
- Timestamp
- User
- Action
- Entity Type
- Entity ID
- Old Values
- New Values
- IP Address

### Export
- Full detail CSV for compliance
- Cannot be modified or deleted

---

## 7. ABC ANALYSIS REPORT

### Purpose
Classify items by value/movement for inventory optimization.

### Classification
- **A Items**: Top 20% by value (80% of total value)
- **B Items**: Next 30% (15% of total value)
- **C Items**: Bottom 50% (5% of total value)

### Columns
- SKU
- Item Name
- Annual Value
- % of Total
- Cumulative %
- Class (A/B/C)

---

## 8. SLOW/FAST MOVING REPORT

### Purpose
Identify inventory turnover patterns.

### Metrics
- Days since last movement
- Movement frequency
- Turnover ratio

### Categories
- Fast moving: > X movements/month
- Normal: Y-X movements/month
- Slow moving: < Y movements/month
- Dead stock: 0 movements in Z days

---

## 9. EXPIRY REPORT

### Purpose
Track expiring inventory.

### Filters
- Days until expiry
- Warehouse
- Category

### Columns
- SKU
- Item Name
- Batch Number
- Quantity
- Expiry Date
- Days Until Expiry
- Value at Risk

---

## 10. REPORT GENERATION ARCHITECTURE

```
┌─────────────┐      ┌─────────────┐      ┌─────────────┐
│  Frontend   │──────│   Node API  │──────│   Python    │
│  (Request)  │      │  (Validate) │      │ (Generate)  │
└─────────────┘      └─────────────┘      └─────────────┘
                                                 │
                                          ┌──────┴──────┐
                                          │             │
                                    ┌─────▼─────┐ ┌─────▼─────┐
                                    │  Oracle   │ │   File    │
                                    │  Query    │ │  Storage  │
                                    └───────────┘ └───────────┘
```

### Process
1. User requests report via frontend
2. Node API validates parameters and permissions
3. Request queued to Python analytics service
4. Python queries Oracle, processes data
5. Generates output file (CSV/Excel/PDF)
6. Stores file temporarily
7. Returns download URL to user

### Large Reports
- Async generation with progress tracking
- Email notification when complete
- Temporary file storage (24h expiry)
