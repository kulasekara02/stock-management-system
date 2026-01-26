# Stock Management System - Oracle Database Design

## 1. ENTITY RELATIONSHIP DIAGRAM (Text)

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           CORE ENTITIES                                 │
└─────────────────────────────────────────────────────────────────────────┘

  ┌──────────────┐       ┌──────────────┐       ┌──────────────┐
  │    USERS     │       │    ROLES     │       │  PERMISSIONS │
  │──────────────│       │──────────────│       │──────────────│
  │ PK user_id   │──────<│ PK role_id   │>──────│ PK perm_id   │
  │    username  │       │    name      │       │    name      │
  │    email     │       │    desc      │       │    resource  │
  │    password  │       └──────────────┘       │    action    │
  │ FK role_id   │                              └──────────────┘
  └──────────────┘

  ┌──────────────┐       ┌──────────────┐       ┌──────────────┐
  │  WAREHOUSES  │       │    ITEMS     │       │ CATEGORIES   │
  │──────────────│       │──────────────│       │──────────────│
  │ PK wh_id     │       │ PK item_id   │       │ PK cat_id    │
  │    code      │       │    sku       │──────<│    name      │
  │    name      │       │    name      │       │ FK parent_id │
  │    address   │       │    desc      │       └──────────────┘
  │    type      │       │ FK cat_id    │
  └──────────────┘       │    unit      │
                         │    min_stock │
                         │    max_stock │
                         └──────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│                           STOCK ENTITIES                                │
└─────────────────────────────────────────────────────────────────────────┘

  ┌──────────────────┐     ┌──────────────────┐     ┌──────────────────┐
  │   STOCK_LEVELS   │     │   STOCK_BATCHES  │     │  STOCK_MOVEMENTS │
  │──────────────────│     │──────────────────│     │──────────────────│
  │ PK level_id      │     │ PK batch_id      │     │ PK movement_id   │
  │ FK item_id       │────<│ FK item_id       │────<│ FK item_id       │
  │ FK warehouse_id  │────<│ FK warehouse_id  │────<│ FK warehouse_id  │
  │    quantity      │     │    batch_no      │     │ FK batch_id      │
  │    reserved_qty  │     │    lot_no        │     │    type          │
  │    available_qty │     │    expiry_date   │     │    quantity      │
  │    updated_at    │     │    quantity      │     │    unit_cost     │
  └──────────────────┘     │    cost_price    │     │ FK reference_id  │
                           └──────────────────┘     │    reference_type│
                                                    │    created_at    │
                                                    │ FK created_by    │
                                                    └──────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│                           ORDER ENTITIES                                │
└─────────────────────────────────────────────────────────────────────────┘

  ┌──────────────┐       ┌──────────────────┐       ┌──────────────┐
  │  SUPPLIERS   │       │ PURCHASE_ORDERS  │       │   PO_ITEMS   │
  │──────────────│       │──────────────────│       │──────────────│
  │ PK supp_id   │──────<│ PK po_id         │>──────│ PK poi_id    │
  │    code      │       │    po_number     │       │ FK po_id     │
  │    name      │       │ FK supplier_id   │       │ FK item_id   │
  │    contact   │       │ FK warehouse_id  │       │    quantity  │
  │    email     │       │    status        │       │    unit_cost │
  │    terms     │       │    order_date    │       │    received  │
  └──────────────┘       │    expected_date │       └──────────────┘
                         │    total_amount  │
                         │ FK created_by    │
                         │ FK approved_by   │
                         └──────────────────┘

  ┌──────────────┐       ┌──────────────────┐       ┌──────────────┐
  │  CUSTOMERS   │       │  SALES_ORDERS    │       │   SO_ITEMS   │
  │──────────────│       │──────────────────│       │──────────────│
  │ PK cust_id   │──────<│ PK so_id         │>──────│ PK soi_id    │
  │    code      │       │    so_number     │       │ FK so_id     │
  │    name      │       │ FK customer_id   │       │ FK item_id   │
  │    type      │       │ FK warehouse_id  │       │    quantity  │
  │    email     │       │    status        │       │    unit_price│
  │    credit    │       │    order_date    │       │    delivered │
  └──────────────┘       │    delivery_date │       └──────────────┘
                         │    total_amount  │
                         └──────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│                        TRANSFER & ADJUSTMENT                            │
└─────────────────────────────────────────────────────────────────────────┘

  ┌────────────────────┐         ┌─────────────────────┐
  │  STOCK_TRANSFERS   │         │  STOCK_ADJUSTMENTS  │
  │────────────────────│         │─────────────────────│
  │ PK transfer_id     │         │ PK adjustment_id    │
  │    transfer_no     │         │    adjustment_no    │
  │ FK from_warehouse  │         │ FK warehouse_id     │
  │ FK to_warehouse    │         │ FK item_id          │
  │    status          │         │ FK batch_id         │
  │    created_at      │         │    quantity         │
  └────────────────────┘         │    reason           │
           │                     │    status           │
           ▼                     └─────────────────────┘
  ┌────────────────────┐
  │  TRANSFER_ITEMS    │
  │────────────────────│
  │ PK ti_id           │
  │ FK transfer_id     │
  │ FK item_id         │
  │ FK batch_id        │
  │    quantity        │
  └────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│                           AUDIT & SYSTEM                                │
└─────────────────────────────────────────────────────────────────────────┘

  ┌─────────────────────┐         ┌─────────────────────┐
  │    AUDIT_LOGS       │         │   SYSTEM_SETTINGS   │
  │─────────────────────│         │─────────────────────│
  │ PK log_id           │         │ PK setting_id       │
  │    timestamp        │         │    key              │
  │ FK user_id          │         │    value            │
  │    action           │         │    description      │
  │    entity_type      │         └─────────────────────┘
  │    entity_id        │
  │    old_values       │         ┌─────────────────────┐
  │    new_values       │         │   NOTIFICATIONS     │
  │    ip_address       │         │─────────────────────│
  └─────────────────────┘         │ PK notif_id         │
                                  │ FK user_id          │
                                  │    type             │
                                  │    message          │
                                  │    read_at          │
                                  └─────────────────────┘
```

---

## 2. TABLE DEFINITIONS

### 2.1 Users & Authentication

```sql
-- ROLES
CREATE TABLE roles (
    role_id         NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name            VARCHAR2(50) NOT NULL UNIQUE,
    description     VARCHAR2(255),
    is_active       NUMBER(1) DEFAULT 1,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- PERMISSIONS
CREATE TABLE permissions (
    permission_id   NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name            VARCHAR2(100) NOT NULL UNIQUE,
    resource        VARCHAR2(50) NOT NULL,
    action          VARCHAR2(20) NOT NULL,
    description     VARCHAR2(255),
    CONSTRAINT uq_perm_resource_action UNIQUE (resource, action)
);

-- ROLE_PERMISSIONS (Junction)
CREATE TABLE role_permissions (
    role_id         NUMBER NOT NULL,
    permission_id   NUMBER NOT NULL,
    CONSTRAINT pk_role_perm PRIMARY KEY (role_id, permission_id),
    CONSTRAINT fk_rp_role FOREIGN KEY (role_id) REFERENCES roles(role_id),
    CONSTRAINT fk_rp_perm FOREIGN KEY (permission_id) REFERENCES permissions(permission_id)
);

-- USERS
CREATE TABLE users (
    user_id         NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    username        VARCHAR2(50) NOT NULL UNIQUE,
    email           VARCHAR2(100) NOT NULL UNIQUE,
    password_hash   VARCHAR2(255) NOT NULL,
    first_name      VARCHAR2(50),
    last_name       VARCHAR2(50),
    role_id         NUMBER NOT NULL,
    is_active       NUMBER(1) DEFAULT 1,
    last_login      TIMESTAMP,
    failed_attempts NUMBER DEFAULT 0,
    locked_until    TIMESTAMP,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_user_role FOREIGN KEY (role_id) REFERENCES roles(role_id)
);

-- REFRESH_TOKENS
CREATE TABLE refresh_tokens (
    token_id        NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id         NUMBER NOT NULL,
    token_hash      VARCHAR2(255) NOT NULL,
    expires_at      TIMESTAMP NOT NULL,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    revoked_at      TIMESTAMP,
    CONSTRAINT fk_rt_user FOREIGN KEY (user_id) REFERENCES users(user_id)
);
```

### 2.2 Warehouses & Locations

```sql
-- WAREHOUSES
CREATE TABLE warehouses (
    warehouse_id    NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    code            VARCHAR2(20) NOT NULL UNIQUE,
    name            VARCHAR2(100) NOT NULL,
    type            VARCHAR2(20) DEFAULT 'WAREHOUSE',
    address_line1   VARCHAR2(255),
    address_line2   VARCHAR2(255),
    city            VARCHAR2(100),
    state           VARCHAR2(100),
    postal_code     VARCHAR2(20),
    country         VARCHAR2(100),
    phone           VARCHAR2(20),
    email           VARCHAR2(100),
    manager_id      NUMBER,
    is_active       NUMBER(1) DEFAULT 1,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_wh_type CHECK (type IN ('WAREHOUSE', 'SHOP', 'DISTRIBUTION')),
    CONSTRAINT fk_wh_manager FOREIGN KEY (manager_id) REFERENCES users(user_id)
);

-- USER_WAREHOUSES (Access Control)
CREATE TABLE user_warehouses (
    user_id         NUMBER NOT NULL,
    warehouse_id    NUMBER NOT NULL,
    CONSTRAINT pk_user_wh PRIMARY KEY (user_id, warehouse_id),
    CONSTRAINT fk_uw_user FOREIGN KEY (user_id) REFERENCES users(user_id),
    CONSTRAINT fk_uw_wh FOREIGN KEY (warehouse_id) REFERENCES warehouses(warehouse_id)
);
```

### 2.3 Items & Categories

```sql
-- CATEGORIES
CREATE TABLE categories (
    category_id     NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name            VARCHAR2(100) NOT NULL,
    parent_id       NUMBER,
    level           NUMBER DEFAULT 1,
    path            VARCHAR2(500),
    is_active       NUMBER(1) DEFAULT 1,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_cat_parent FOREIGN KEY (parent_id) REFERENCES categories(category_id)
);

-- UNITS_OF_MEASURE
CREATE TABLE units_of_measure (
    uom_id          NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    code            VARCHAR2(10) NOT NULL UNIQUE,
    name            VARCHAR2(50) NOT NULL,
    description     VARCHAR2(255)
);

-- ITEMS
CREATE TABLE items (
    item_id         NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    sku             VARCHAR2(50) NOT NULL UNIQUE,
    barcode         VARCHAR2(50) UNIQUE,
    name            VARCHAR2(200) NOT NULL,
    description     CLOB,
    category_id     NUMBER,
    uom_id          NUMBER NOT NULL,
    cost_price      NUMBER(15,4) DEFAULT 0,
    selling_price   NUMBER(15,4) DEFAULT 0,
    min_stock_level NUMBER(15,4) DEFAULT 0,
    max_stock_level NUMBER(15,4),
    reorder_point   NUMBER(15,4) DEFAULT 0,
    reorder_qty     NUMBER(15,4) DEFAULT 0,
    lead_time_days  NUMBER DEFAULT 0,
    weight          NUMBER(10,4),
    dimensions      VARCHAR2(100),
    is_batch_tracked NUMBER(1) DEFAULT 0,
    is_expiry_tracked NUMBER(1) DEFAULT 0,
    status          VARCHAR2(20) DEFAULT 'ACTIVE',
    image_url       VARCHAR2(500),
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_item_status CHECK (status IN ('ACTIVE', 'INACTIVE', 'DISCONTINUED', 'DRAFT')),
    CONSTRAINT fk_item_cat FOREIGN KEY (category_id) REFERENCES categories(category_id),
    CONSTRAINT fk_item_uom FOREIGN KEY (uom_id) REFERENCES units_of_measure(uom_id)
);

-- ITEM_WAREHOUSE_SETTINGS (Per-warehouse settings)
CREATE TABLE item_warehouse_settings (
    iws_id          NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    item_id         NUMBER NOT NULL,
    warehouse_id    NUMBER NOT NULL,
    min_stock_level NUMBER(15,4),
    max_stock_level NUMBER(15,4),
    reorder_point   NUMBER(15,4),
    bin_location    VARCHAR2(50),
    CONSTRAINT uq_iws UNIQUE (item_id, warehouse_id),
    CONSTRAINT fk_iws_item FOREIGN KEY (item_id) REFERENCES items(item_id),
    CONSTRAINT fk_iws_wh FOREIGN KEY (warehouse_id) REFERENCES warehouses(warehouse_id)
);
```

### 2.4 Stock Management

```sql
-- STOCK_LEVELS (Current stock per item per warehouse)
CREATE TABLE stock_levels (
    level_id        NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    item_id         NUMBER NOT NULL,
    warehouse_id    NUMBER NOT NULL,
    quantity        NUMBER(15,4) DEFAULT 0,
    reserved_qty    NUMBER(15,4) DEFAULT 0,
    available_qty   NUMBER(15,4) GENERATED ALWAYS AS (quantity - reserved_qty) VIRTUAL,
    last_movement_at TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_stock_level UNIQUE (item_id, warehouse_id),
    CONSTRAINT fk_sl_item FOREIGN KEY (item_id) REFERENCES items(item_id),
    CONSTRAINT fk_sl_wh FOREIGN KEY (warehouse_id) REFERENCES warehouses(warehouse_id),
    CONSTRAINT chk_qty_positive CHECK (quantity >= 0),
    CONSTRAINT chk_reserved_positive CHECK (reserved_qty >= 0)
);

-- STOCK_BATCHES (Batch/Lot tracking)
CREATE TABLE stock_batches (
    batch_id        NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    item_id         NUMBER NOT NULL,
    warehouse_id    NUMBER NOT NULL,
    batch_number    VARCHAR2(50) NOT NULL,
    lot_number      VARCHAR2(50),
    expiry_date     DATE,
    manufacture_date DATE,
    quantity        NUMBER(15,4) DEFAULT 0,
    reserved_qty    NUMBER(15,4) DEFAULT 0,
    cost_price      NUMBER(15,4),
    status          VARCHAR2(20) DEFAULT 'AVAILABLE',
    received_date   DATE DEFAULT SYSDATE,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_batch UNIQUE (item_id, warehouse_id, batch_number),
    CONSTRAINT chk_batch_status CHECK (status IN ('AVAILABLE', 'RESERVED', 'EXPIRED', 'QUARANTINE')),
    CONSTRAINT fk_batch_item FOREIGN KEY (item_id) REFERENCES items(item_id),
    CONSTRAINT fk_batch_wh FOREIGN KEY (warehouse_id) REFERENCES warehouses(warehouse_id)
);

-- STOCK_MOVEMENTS (Ledger approach - immutable)
CREATE TABLE stock_movements (
    movement_id     NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    movement_type   VARCHAR2(20) NOT NULL,
    item_id         NUMBER NOT NULL,
    warehouse_id    NUMBER NOT NULL,
    batch_id        NUMBER,
    quantity        NUMBER(15,4) NOT NULL,
    unit_cost       NUMBER(15,4),
    total_cost      NUMBER(15,4),
    reference_type  VARCHAR2(50),
    reference_id    NUMBER,
    reference_no    VARCHAR2(50),
    notes           VARCHAR2(500),
    created_by      NUMBER NOT NULL,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_mvmt_type CHECK (movement_type IN (
        'IN', 'OUT', 'TRANSFER_IN', 'TRANSFER_OUT',
        'ADJUSTMENT_IN', 'ADJUSTMENT_OUT', 'RETURN_IN', 'RETURN_OUT',
        'OPENING', 'WRITE_OFF'
    )),
    CONSTRAINT fk_mvmt_item FOREIGN KEY (item_id) REFERENCES items(item_id),
    CONSTRAINT fk_mvmt_wh FOREIGN KEY (warehouse_id) REFERENCES warehouses(warehouse_id),
    CONSTRAINT fk_mvmt_batch FOREIGN KEY (batch_id) REFERENCES stock_batches(batch_id),
    CONSTRAINT fk_mvmt_user FOREIGN KEY (created_by) REFERENCES users(user_id)
);
```

### 2.5 Suppliers & Purchase Orders

```sql
-- SUPPLIERS
CREATE TABLE suppliers (
    supplier_id     NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    code            VARCHAR2(20) NOT NULL UNIQUE,
    name            VARCHAR2(200) NOT NULL,
    contact_person  VARCHAR2(100),
    email           VARCHAR2(100),
    phone           VARCHAR2(20),
    address         VARCHAR2(500),
    payment_terms   VARCHAR2(100),
    lead_time_days  NUMBER DEFAULT 0,
    rating          NUMBER(3,2),
    is_active       NUMBER(1) DEFAULT 1,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- PURCHASE_ORDERS
CREATE TABLE purchase_orders (
    po_id           NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    po_number       VARCHAR2(30) NOT NULL UNIQUE,
    supplier_id     NUMBER NOT NULL,
    warehouse_id    NUMBER NOT NULL,
    status          VARCHAR2(20) DEFAULT 'DRAFT',
    order_date      DATE DEFAULT SYSDATE,
    expected_date   DATE,
    received_date   DATE,
    subtotal        NUMBER(15,4) DEFAULT 0,
    tax_amount      NUMBER(15,4) DEFAULT 0,
    total_amount    NUMBER(15,4) DEFAULT 0,
    notes           VARCHAR2(1000),
    created_by      NUMBER NOT NULL,
    approved_by     NUMBER,
    approved_at     TIMESTAMP,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_po_status CHECK (status IN (
        'DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'PARTIALLY_RECEIVED',
        'RECEIVED', 'CLOSED', 'CANCELLED'
    )),
    CONSTRAINT fk_po_supplier FOREIGN KEY (supplier_id) REFERENCES suppliers(supplier_id),
    CONSTRAINT fk_po_wh FOREIGN KEY (warehouse_id) REFERENCES warehouses(warehouse_id),
    CONSTRAINT fk_po_created FOREIGN KEY (created_by) REFERENCES users(user_id),
    CONSTRAINT fk_po_approved FOREIGN KEY (approved_by) REFERENCES users(user_id)
);

-- PURCHASE_ORDER_ITEMS
CREATE TABLE purchase_order_items (
    poi_id          NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    po_id           NUMBER NOT NULL,
    item_id         NUMBER NOT NULL,
    quantity        NUMBER(15,4) NOT NULL,
    received_qty    NUMBER(15,4) DEFAULT 0,
    unit_cost       NUMBER(15,4) NOT NULL,
    tax_rate        NUMBER(5,2) DEFAULT 0,
    line_total      NUMBER(15,4),
    notes           VARCHAR2(500),
    CONSTRAINT fk_poi_po FOREIGN KEY (po_id) REFERENCES purchase_orders(po_id) ON DELETE CASCADE,
    CONSTRAINT fk_poi_item FOREIGN KEY (item_id) REFERENCES items(item_id)
);

-- GOODS_RECEIPT_NOTES
CREATE TABLE goods_receipt_notes (
    grn_id          NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    grn_number      VARCHAR2(30) NOT NULL UNIQUE,
    po_id           NUMBER NOT NULL,
    warehouse_id    NUMBER NOT NULL,
    receipt_date    DATE DEFAULT SYSDATE,
    status          VARCHAR2(20) DEFAULT 'DRAFT',
    notes           VARCHAR2(1000),
    created_by      NUMBER NOT NULL,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_grn_po FOREIGN KEY (po_id) REFERENCES purchase_orders(po_id),
    CONSTRAINT fk_grn_wh FOREIGN KEY (warehouse_id) REFERENCES warehouses(warehouse_id),
    CONSTRAINT fk_grn_user FOREIGN KEY (created_by) REFERENCES users(user_id)
);

-- GOODS_RECEIPT_ITEMS
CREATE TABLE goods_receipt_items (
    gri_id          NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    grn_id          NUMBER NOT NULL,
    poi_id          NUMBER NOT NULL,
    item_id         NUMBER NOT NULL,
    quantity        NUMBER(15,4) NOT NULL,
    batch_number    VARCHAR2(50),
    expiry_date     DATE,
    unit_cost       NUMBER(15,4),
    CONSTRAINT fk_gri_grn FOREIGN KEY (grn_id) REFERENCES goods_receipt_notes(grn_id) ON DELETE CASCADE,
    CONSTRAINT fk_gri_poi FOREIGN KEY (poi_id) REFERENCES purchase_order_items(poi_id),
    CONSTRAINT fk_gri_item FOREIGN KEY (item_id) REFERENCES items(item_id)
);
```

### 2.6 Customers & Sales Orders

```sql
-- CUSTOMERS
CREATE TABLE customers (
    customer_id     NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    code            VARCHAR2(20) NOT NULL UNIQUE,
    name            VARCHAR2(200) NOT NULL,
    type            VARCHAR2(20) DEFAULT 'RETAIL',
    contact_person  VARCHAR2(100),
    email           VARCHAR2(100),
    phone           VARCHAR2(20),
    address         VARCHAR2(500),
    credit_limit    NUMBER(15,4) DEFAULT 0,
    payment_terms   VARCHAR2(100),
    price_tier      VARCHAR2(20) DEFAULT 'STANDARD',
    is_active       NUMBER(1) DEFAULT 1,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_cust_type CHECK (type IN ('RETAIL', 'WHOLESALE', 'DISTRIBUTOR'))
);

-- SALES_ORDERS
CREATE TABLE sales_orders (
    so_id           NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    so_number       VARCHAR2(30) NOT NULL UNIQUE,
    customer_id     NUMBER NOT NULL,
    warehouse_id    NUMBER NOT NULL,
    status          VARCHAR2(20) DEFAULT 'DRAFT',
    order_date      DATE DEFAULT SYSDATE,
    delivery_date   DATE,
    shipped_date    DATE,
    subtotal        NUMBER(15,4) DEFAULT 0,
    tax_amount      NUMBER(15,4) DEFAULT 0,
    discount_amount NUMBER(15,4) DEFAULT 0,
    total_amount    NUMBER(15,4) DEFAULT 0,
    notes           VARCHAR2(1000),
    shipping_address VARCHAR2(500),
    created_by      NUMBER NOT NULL,
    approved_by     NUMBER,
    approved_at     TIMESTAMP,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_so_status CHECK (status IN (
        'DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'PROCESSING',
        'PARTIALLY_DELIVERED', 'DELIVERED', 'CLOSED', 'CANCELLED'
    )),
    CONSTRAINT fk_so_cust FOREIGN KEY (customer_id) REFERENCES customers(customer_id),
    CONSTRAINT fk_so_wh FOREIGN KEY (warehouse_id) REFERENCES warehouses(warehouse_id),
    CONSTRAINT fk_so_created FOREIGN KEY (created_by) REFERENCES users(user_id),
    CONSTRAINT fk_so_approved FOREIGN KEY (approved_by) REFERENCES users(user_id)
);

-- SALES_ORDER_ITEMS
CREATE TABLE sales_order_items (
    soi_id          NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    so_id           NUMBER NOT NULL,
    item_id         NUMBER NOT NULL,
    quantity        NUMBER(15,4) NOT NULL,
    delivered_qty   NUMBER(15,4) DEFAULT 0,
    unit_price      NUMBER(15,4) NOT NULL,
    discount_pct    NUMBER(5,2) DEFAULT 0,
    tax_rate        NUMBER(5,2) DEFAULT 0,
    line_total      NUMBER(15,4),
    notes           VARCHAR2(500),
    CONSTRAINT fk_soi_so FOREIGN KEY (so_id) REFERENCES sales_orders(so_id) ON DELETE CASCADE,
    CONSTRAINT fk_soi_item FOREIGN KEY (item_id) REFERENCES items(item_id)
);
```

### 2.7 Transfers & Adjustments

```sql
-- STOCK_TRANSFERS
CREATE TABLE stock_transfers (
    transfer_id     NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    transfer_number VARCHAR2(30) NOT NULL UNIQUE,
    from_warehouse  NUMBER NOT NULL,
    to_warehouse    NUMBER NOT NULL,
    status          VARCHAR2(20) DEFAULT 'DRAFT',
    request_date    DATE DEFAULT SYSDATE,
    ship_date       DATE,
    receive_date    DATE,
    notes           VARCHAR2(1000),
    created_by      NUMBER NOT NULL,
    approved_by     NUMBER,
    approved_at     TIMESTAMP,
    received_by     NUMBER,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_transfer_status CHECK (status IN (
        'DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'IN_TRANSIT',
        'RECEIVED', 'COMPLETED', 'CANCELLED'
    )),
    CONSTRAINT chk_diff_wh CHECK (from_warehouse != to_warehouse),
    CONSTRAINT fk_tr_from FOREIGN KEY (from_warehouse) REFERENCES warehouses(warehouse_id),
    CONSTRAINT fk_tr_to FOREIGN KEY (to_warehouse) REFERENCES warehouses(warehouse_id),
    CONSTRAINT fk_tr_created FOREIGN KEY (created_by) REFERENCES users(user_id)
);

-- STOCK_TRANSFER_ITEMS
CREATE TABLE stock_transfer_items (
    sti_id          NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    transfer_id     NUMBER NOT NULL,
    item_id         NUMBER NOT NULL,
    batch_id        NUMBER,
    quantity        NUMBER(15,4) NOT NULL,
    received_qty    NUMBER(15,4) DEFAULT 0,
    notes           VARCHAR2(500),
    CONSTRAINT fk_sti_transfer FOREIGN KEY (transfer_id) REFERENCES stock_transfers(transfer_id) ON DELETE CASCADE,
    CONSTRAINT fk_sti_item FOREIGN KEY (item_id) REFERENCES items(item_id),
    CONSTRAINT fk_sti_batch FOREIGN KEY (batch_id) REFERENCES stock_batches(batch_id)
);

-- STOCK_ADJUSTMENTS
CREATE TABLE stock_adjustments (
    adjustment_id   NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    adjustment_number VARCHAR2(30) NOT NULL UNIQUE,
    warehouse_id    NUMBER NOT NULL,
    adjustment_type VARCHAR2(20) NOT NULL,
    reason          VARCHAR2(100) NOT NULL,
    status          VARCHAR2(20) DEFAULT 'DRAFT',
    notes           VARCHAR2(1000),
    created_by      NUMBER NOT NULL,
    approved_by     NUMBER,
    approved_at     TIMESTAMP,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_adj_type CHECK (adjustment_type IN ('POSITIVE', 'NEGATIVE')),
    CONSTRAINT chk_adj_status CHECK (status IN ('DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'CANCELLED')),
    CONSTRAINT fk_adj_wh FOREIGN KEY (warehouse_id) REFERENCES warehouses(warehouse_id),
    CONSTRAINT fk_adj_created FOREIGN KEY (created_by) REFERENCES users(user_id)
);

-- STOCK_ADJUSTMENT_ITEMS
CREATE TABLE stock_adjustment_items (
    sai_id          NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    adjustment_id   NUMBER NOT NULL,
    item_id         NUMBER NOT NULL,
    batch_id        NUMBER,
    quantity        NUMBER(15,4) NOT NULL,
    unit_cost       NUMBER(15,4),
    notes           VARCHAR2(500),
    CONSTRAINT fk_sai_adj FOREIGN KEY (adjustment_id) REFERENCES stock_adjustments(adjustment_id) ON DELETE CASCADE,
    CONSTRAINT fk_sai_item FOREIGN KEY (item_id) REFERENCES items(item_id),
    CONSTRAINT fk_sai_batch FOREIGN KEY (batch_id) REFERENCES stock_batches(batch_id)
);
```

### 2.8 Audit & System

```sql
-- AUDIT_LOGS
CREATE TABLE audit_logs (
    log_id          NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    timestamp       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    user_id         NUMBER,
    username        VARCHAR2(50),
    action          VARCHAR2(50) NOT NULL,
    entity_type     VARCHAR2(50) NOT NULL,
    entity_id       NUMBER,
    old_values      CLOB,
    new_values      CLOB,
    ip_address      VARCHAR2(45),
    user_agent      VARCHAR2(500),
    session_id      VARCHAR2(100),
    CONSTRAINT fk_audit_user FOREIGN KEY (user_id) REFERENCES users(user_id)
);

-- NOTIFICATIONS
CREATE TABLE notifications (
    notification_id NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id         NUMBER NOT NULL,
    type            VARCHAR2(50) NOT NULL,
    title           VARCHAR2(200) NOT NULL,
    message         VARCHAR2(1000),
    link            VARCHAR2(500),
    is_read         NUMBER(1) DEFAULT 0,
    read_at         TIMESTAMP,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_notif_user FOREIGN KEY (user_id) REFERENCES users(user_id)
);

-- SYSTEM_SETTINGS
CREATE TABLE system_settings (
    setting_id      NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    setting_key     VARCHAR2(100) NOT NULL UNIQUE,
    setting_value   VARCHAR2(1000),
    data_type       VARCHAR2(20) DEFAULT 'STRING',
    description     VARCHAR2(500),
    updated_by      NUMBER,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- NUMBER_SEQUENCES (For generating document numbers)
CREATE TABLE number_sequences (
    sequence_id     NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    sequence_type   VARCHAR2(20) NOT NULL,
    prefix          VARCHAR2(10),
    current_value   NUMBER DEFAULT 0,
    fiscal_year     NUMBER,
    CONSTRAINT uq_seq UNIQUE (sequence_type, fiscal_year)
);
```

---

## 3. INDEXES

```sql
-- Users & Auth
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role_id);
CREATE INDEX idx_refresh_tokens_user ON refresh_tokens(user_id);
CREATE INDEX idx_refresh_tokens_expires ON refresh_tokens(expires_at);

-- Items
CREATE INDEX idx_items_sku ON items(sku);
CREATE INDEX idx_items_barcode ON items(barcode);
CREATE INDEX idx_items_category ON items(category_id);
CREATE INDEX idx_items_status ON items(status);
CREATE INDEX idx_items_name ON items(UPPER(name));

-- Stock
CREATE INDEX idx_stock_levels_item ON stock_levels(item_id);
CREATE INDEX idx_stock_levels_wh ON stock_levels(warehouse_id);
CREATE INDEX idx_stock_batches_item ON stock_batches(item_id);
CREATE INDEX idx_stock_batches_expiry ON stock_batches(expiry_date);
CREATE INDEX idx_movements_item ON stock_movements(item_id);
CREATE INDEX idx_movements_wh ON stock_movements(warehouse_id);
CREATE INDEX idx_movements_type ON stock_movements(movement_type);
CREATE INDEX idx_movements_date ON stock_movements(created_at);
CREATE INDEX idx_movements_ref ON stock_movements(reference_type, reference_id);

-- Orders
CREATE INDEX idx_po_supplier ON purchase_orders(supplier_id);
CREATE INDEX idx_po_status ON purchase_orders(status);
CREATE INDEX idx_po_date ON purchase_orders(order_date);
CREATE INDEX idx_so_customer ON sales_orders(customer_id);
CREATE INDEX idx_so_status ON sales_orders(status);
CREATE INDEX idx_so_date ON sales_orders(order_date);

-- Audit
CREATE INDEX idx_audit_timestamp ON audit_logs(timestamp);
CREATE INDEX idx_audit_user ON audit_logs(user_id);
CREATE INDEX idx_audit_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_action ON audit_logs(action);

-- Notifications
CREATE INDEX idx_notif_user ON notifications(user_id, is_read);
```

---

## 4. PERFORMANCE NOTES

### 4.1 Partitioning Strategy
```sql
-- Partition audit_logs by month
ALTER TABLE audit_logs MODIFY
PARTITION BY RANGE (timestamp)
INTERVAL (NUMTOYMINTERVAL(1, 'MONTH'))
(PARTITION p_initial VALUES LESS THAN (TO_DATE('2024-01-01', 'YYYY-MM-DD')));

-- Partition stock_movements by month
ALTER TABLE stock_movements MODIFY
PARTITION BY RANGE (created_at)
INTERVAL (NUMTOYMINTERVAL(1, 'MONTH'))
(PARTITION p_initial VALUES LESS THAN (TO_DATE('2024-01-01', 'YYYY-MM-DD')));
```

### 4.2 Materialized Views (for Reports)
```sql
-- Stock summary by warehouse
CREATE MATERIALIZED VIEW mv_stock_summary
REFRESH FAST ON DEMAND
AS
SELECT
    warehouse_id,
    COUNT(DISTINCT item_id) as item_count,
    SUM(quantity) as total_quantity,
    SUM(quantity * i.cost_price) as total_value
FROM stock_levels sl
JOIN items i ON sl.item_id = i.item_id
GROUP BY warehouse_id;
```

### 4.3 Data Integrity Notes
- Use SERIALIZABLE isolation for stock movements
- Implement optimistic locking with version columns
- Use database triggers for automatic audit logging
- Constraint checks prevent negative stock
- Foreign keys ensure referential integrity
