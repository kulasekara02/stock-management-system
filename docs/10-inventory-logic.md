# Stock Management System - Inventory Logic

## 1. MOVEMENT TYPES

| Type | Direction | Stock Effect | Source |
|------|-----------|--------------|--------|
| IN | Increase | +quantity | Purchase receipt, Opening |
| OUT | Decrease | -quantity | Sales delivery |
| TRANSFER_OUT | Decrease | -quantity | Transfer dispatch |
| TRANSFER_IN | Increase | +quantity | Transfer receive |
| ADJUSTMENT_IN | Increase | +quantity | Positive adjustment |
| ADJUSTMENT_OUT | Decrease | -quantity | Negative adjustment |
| RETURN_IN | Increase | +quantity | Customer return |
| RETURN_OUT | Decrease | -quantity | Supplier return |
| OPENING | Increase | +quantity | Initial stock |
| WRITE_OFF | Decrease | -quantity | Damage/expiry |

---

## 2. STOCK CALCULATION (LEDGER APPROACH)

### Principle
Stock level is calculated from the sum of all movements, not stored as a mutable value.

### Current Stock Formula
```sql
SELECT
    item_id,
    warehouse_id,
    SUM(CASE
        WHEN movement_type IN ('IN', 'TRANSFER_IN', 'ADJUSTMENT_IN', 'RETURN_IN', 'OPENING')
        THEN quantity
        ELSE -quantity
    END) as current_stock
FROM stock_movements
WHERE item_id = :item_id
  AND warehouse_id = :warehouse_id
GROUP BY item_id, warehouse_id;
```

### Denormalized Stock Level Table
For performance, we maintain `stock_levels` table:
- Updated after each movement via trigger/application logic
- Used for reads and reports
- Periodically reconciled with movements ledger

### Reconciliation Query
```sql
-- Compare ledger vs cached stock
SELECT
    sl.item_id,
    sl.warehouse_id,
    sl.quantity as cached_qty,
    COALESCE(m.calculated_qty, 0) as ledger_qty,
    sl.quantity - COALESCE(m.calculated_qty, 0) as variance
FROM stock_levels sl
LEFT JOIN (
    SELECT
        item_id,
        warehouse_id,
        SUM(CASE WHEN movement_type LIKE '%_IN' OR movement_type = 'IN' OR movement_type = 'OPENING'
            THEN quantity ELSE -quantity END) as calculated_qty
    FROM stock_movements
    GROUP BY item_id, warehouse_id
) m ON sl.item_id = m.item_id AND sl.warehouse_id = m.warehouse_id
WHERE ABS(sl.quantity - COALESCE(m.calculated_qty, 0)) > 0.001;
```

---

## 3. PREVENTING NEGATIVE STOCK

### Rule
Stock cannot go below zero at any warehouse.

### Implementation

#### Option 1: Application-Level Check (Recommended)
```typescript
async function createStockOut(itemId: number, warehouseId: number, quantity: number) {
    // Start transaction
    const transaction = await db.transaction();

    try {
        // Lock the stock level row
        const stockLevel = await transaction.query(`
            SELECT quantity, reserved_qty
            FROM stock_levels
            WHERE item_id = :itemId AND warehouse_id = :warehouseId
            FOR UPDATE
        `, { itemId, warehouseId });

        const available = stockLevel.quantity - stockLevel.reserved_qty;

        if (available < quantity) {
            throw new BusinessError('INSUFFICIENT_STOCK',
                `Available: ${available}, Requested: ${quantity}`);
        }

        // Create movement
        await createMovement(transaction, ...);

        // Update stock level
        await updateStockLevel(transaction, itemId, warehouseId, -quantity);

        await transaction.commit();
    } catch (error) {
        await transaction.rollback();
        throw error;
    }
}
```

#### Option 2: Database Trigger
```sql
CREATE OR REPLACE TRIGGER trg_prevent_negative_stock
BEFORE INSERT ON stock_movements
FOR EACH ROW
DECLARE
    v_current_qty NUMBER;
    v_new_qty NUMBER;
BEGIN
    -- Only check for OUT movements
    IF :NEW.movement_type IN ('OUT', 'TRANSFER_OUT', 'ADJUSTMENT_OUT', 'RETURN_OUT', 'WRITE_OFF') THEN
        SELECT quantity INTO v_current_qty
        FROM stock_levels
        WHERE item_id = :NEW.item_id
          AND warehouse_id = :NEW.warehouse_id
        FOR UPDATE;

        v_new_qty := v_current_qty - :NEW.quantity;

        IF v_new_qty < 0 THEN
            RAISE_APPLICATION_ERROR(-20001,
                'Insufficient stock. Available: ' || v_current_qty ||
                ', Requested: ' || :NEW.quantity);
        END IF;
    END IF;
END;
```

---

## 4. BATCH/LOT TRACKING

### When to Use
- Perishable items (food, medicine)
- Items requiring traceability
- Items with warranties
- Regulatory requirements

### Batch Model
```sql
stock_batches:
  - batch_id (PK)
  - item_id (FK)
  - warehouse_id (FK)
  - batch_number (unique per item/warehouse)
  - lot_number
  - expiry_date
  - manufacture_date
  - quantity
  - reserved_qty
  - cost_price
  - status (AVAILABLE, RESERVED, EXPIRED, QUARANTINE)
```

### FIFO (First In, First Out)
```sql
-- Select batches for stock out (FIFO)
SELECT batch_id, quantity - reserved_qty as available
FROM stock_batches
WHERE item_id = :itemId
  AND warehouse_id = :warehouseId
  AND status = 'AVAILABLE'
  AND quantity > reserved_qty
ORDER BY received_date ASC, batch_id ASC;
```

### FEFO (First Expiry, First Out)
```sql
-- Select batches for stock out (FEFO - for perishables)
SELECT batch_id, quantity - reserved_qty as available, expiry_date
FROM stock_batches
WHERE item_id = :itemId
  AND warehouse_id = :warehouseId
  AND status = 'AVAILABLE'
  AND quantity > reserved_qty
  AND (expiry_date IS NULL OR expiry_date > SYSDATE)
ORDER BY expiry_date ASC NULLS LAST, received_date ASC;
```

---

## 5. EXPIRY HANDLING

### Expiry Check Job (Daily)
```sql
-- Mark expired batches
UPDATE stock_batches
SET status = 'EXPIRED'
WHERE expiry_date < SYSDATE
  AND status = 'AVAILABLE';
```

### Expiry Alerts
```sql
-- Get items expiring in next 30 days
SELECT
    b.batch_id,
    i.sku,
    i.name,
    b.batch_number,
    b.quantity,
    b.expiry_date,
    TRUNC(b.expiry_date - SYSDATE) as days_until_expiry,
    w.name as warehouse_name
FROM stock_batches b
JOIN items i ON b.item_id = i.item_id
JOIN warehouses w ON b.warehouse_id = w.warehouse_id
WHERE b.status = 'AVAILABLE'
  AND b.expiry_date BETWEEN SYSDATE AND SYSDATE + 30
ORDER BY b.expiry_date ASC;
```

---

## 6. RESERVED QUANTITY

### Purpose
Prevent selling stock that's already committed to orders.

### Reservation Flow
```
1. Sales Order Created (DRAFT) → No reservation
2. Sales Order Approved → Reserve quantity
3. Sales Order Delivered → Release reservation, create OUT movement
4. Sales Order Cancelled → Release reservation
```

### Reservation Logic
```typescript
async function reserveStock(soId: number) {
    const items = await getSalesOrderItems(soId);

    for (const item of items) {
        // Check available (quantity - already_reserved)
        const stockLevel = await getStockLevel(item.itemId, item.warehouseId);
        const available = stockLevel.quantity - stockLevel.reserved_qty;

        if (available < item.quantity) {
            throw new BusinessError('INSUFFICIENT_AVAILABLE_STOCK');
        }

        // Update reserved quantity
        await db.query(`
            UPDATE stock_levels
            SET reserved_qty = reserved_qty + :qty
            WHERE item_id = :itemId AND warehouse_id = :warehouseId
        `, { qty: item.quantity, itemId: item.itemId, warehouseId: item.warehouseId });

        // If batch tracked, reserve specific batches
        if (item.isBatchTracked) {
            await reserveBatches(item);
        }
    }
}
```

---

## 7. CONCURRENCY CONTROL

### Strategy: Pessimistic Locking
For critical stock operations, use SELECT FOR UPDATE.

```sql
-- Lock stock level row before update
SELECT * FROM stock_levels
WHERE item_id = :itemId AND warehouse_id = :warehouseId
FOR UPDATE WAIT 5;  -- Wait up to 5 seconds for lock
```

### Strategy: Optimistic Locking (Alternative)
Add version column to stock_levels.

```sql
-- Update with version check
UPDATE stock_levels
SET quantity = quantity - :qty,
    version = version + 1,
    updated_at = CURRENT_TIMESTAMP
WHERE item_id = :itemId
  AND warehouse_id = :warehouseId
  AND version = :expectedVersion;

-- If rows affected = 0, concurrent modification occurred
```

---

## 8. EXAMPLE FLOWS

### Flow 1: Purchase Order Receipt
```
1. PO Status: APPROVED
2. User clicks "Receive Goods"
3. System validates:
   - PO is in correct status
   - Quantities don't exceed ordered
4. For each item:
   a. Create stock_movements record (type: IN)
   b. Create/update stock_batches (if batch tracked)
   c. Update stock_levels (increment quantity)
5. Update PO item received quantities
6. Update PO status (PARTIALLY_RECEIVED or RECEIVED)
7. Check if any items now above min stock (clear alerts)
8. Commit transaction
```

### Flow 2: Sales Order Delivery
```
1. SO Status: APPROVED
2. User clicks "Deliver"
3. System validates:
   - SO is in correct status
   - Stock is available (not just reserved)
4. For each item:
   a. Select batches (FIFO/FEFO)
   b. Create stock_movements record (type: OUT)
   c. Update stock_batches (decrement quantity)
   d. Update stock_levels (decrement quantity, decrement reserved)
5. Update SO item delivered quantities
6. Update SO status
7. Check if any items now below min stock (create alerts)
8. Commit transaction
```

### Flow 3: Stock Transfer
```
1. Transfer Status: APPROVED
2. Source warehouse: SHIP
   a. Create TRANSFER_OUT movement
   b. Decrement source stock_levels
   c. Update transfer status to IN_TRANSIT
3. Destination warehouse: RECEIVE
   a. Validate received quantities
   b. Create TRANSFER_IN movement
   c. Increment destination stock_levels
   d. Handle batch transfer (new batch or merge)
   e. Update transfer status to COMPLETED
```

### Flow 4: Stock Count Adjustment
```
1. Physical count reveals variance
2. Create adjustment record with reason
3. Approval workflow (if required)
4. On approval:
   a. Create ADJUSTMENT_IN or ADJUSTMENT_OUT movement
   b. Update stock_levels
   c. Update batch quantities (if batch tracked)
5. Log full audit trail with variance details
```
