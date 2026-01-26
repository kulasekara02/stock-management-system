# Stock Management System - API Specification

## 1. API CONVENTIONS

### Base URL
```
Production: https://api.stockms.com/v1
Staging:    https://api-staging.stockms.com/v1
```

### Versioning
- URL path versioning: `/v1/`, `/v2/`
- Header: `X-API-Version: 1`

### Authentication
- Bearer token in Authorization header
- `Authorization: Bearer <jwt_token>`

### Request Format
- Content-Type: `application/json`
- Accept: `application/json`

### Response Format
```json
{
  "success": true,
  "data": { },
  "meta": {
    "timestamp": "2024-01-15T10:30:00Z",
    "requestId": "uuid-here"
  }
}
```

### Error Format
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "details": [
      { "field": "email", "message": "Invalid email format" }
    ]
  },
  "meta": {
    "timestamp": "2024-01-15T10:30:00Z",
    "requestId": "uuid-here"
  }
}
```

### Error Codes
| HTTP Status | Code | Description |
|-------------|------|-------------|
| 400 | VALIDATION_ERROR | Invalid input |
| 401 | UNAUTHORIZED | Missing/invalid token |
| 403 | FORBIDDEN | Insufficient permissions |
| 404 | NOT_FOUND | Resource not found |
| 409 | CONFLICT | Duplicate/conflict |
| 422 | BUSINESS_ERROR | Business rule violation |
| 429 | RATE_LIMITED | Too many requests |
| 500 | INTERNAL_ERROR | Server error |

### Pagination
```
GET /items?page=1&limit=20&sort=name&order=asc
```
Response:
```json
{
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 20,
    "totalItems": 150,
    "totalPages": 8,
    "hasNext": true,
    "hasPrev": false
  }
}
```

### Filtering
```
GET /items?category=123&status=ACTIVE&search=widget
GET /items?created_after=2024-01-01&created_before=2024-12-31
```

### Field Selection
```
GET /items?fields=id,sku,name,quantity
```

---

## 2. AUTHENTICATION ENDPOINTS

### POST /auth/login
Login and get tokens.

**Request:**
```json
{
  "username": "john.doe",
  "password": "securePassword123"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbG...",
    "refreshToken": "eyJhbG...",
    "expiresIn": 900,
    "tokenType": "Bearer",
    "user": {
      "id": 1,
      "username": "john.doe",
      "email": "john@example.com",
      "role": "MANAGER",
      "warehouses": [1, 2, 3]
    }
  }
}
```

### POST /auth/refresh
Refresh access token.

**Request:**
```json
{
  "refreshToken": "eyJhbG..."
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbG...",
    "expiresIn": 900
  }
}
```

### POST /auth/logout
Revoke refresh token.

**Request:**
```json
{
  "refreshToken": "eyJhbG..."
}
```

### POST /auth/password/change
Change password (authenticated).

**Request:**
```json
{
  "currentPassword": "oldPassword",
  "newPassword": "newSecurePassword123"
}
```

### POST /auth/password/forgot
Request password reset.

**Request:**
```json
{
  "email": "john@example.com"
}
```

### POST /auth/password/reset
Reset password with token.

**Request:**
```json
{
  "token": "reset-token-here",
  "newPassword": "newSecurePassword123"
}
```

---

## 3. USER MANAGEMENT ENDPOINTS

### GET /users
List users (Admin only).

**Query Parameters:**
- `page`, `limit`, `sort`, `order`
- `role`: Filter by role ID
- `status`: ACTIVE | INACTIVE
- `search`: Search by name/email

**Response (200):**
```json
{
  "data": [
    {
      "id": 1,
      "username": "john.doe",
      "email": "john@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": { "id": 2, "name": "MANAGER" },
      "isActive": true,
      "lastLogin": "2024-01-15T08:00:00Z",
      "createdAt": "2023-06-01T00:00:00Z"
    }
  ],
  "pagination": { ... }
}
```

### POST /users
Create user.

**Request:**
```json
{
  "username": "jane.smith",
  "email": "jane@example.com",
  "password": "initialPassword123",
  "firstName": "Jane",
  "lastName": "Smith",
  "roleId": 3,
  "warehouseIds": [1, 2]
}
```

### GET /users/:id
Get user details.

### PUT /users/:id
Update user.

### DELETE /users/:id
Deactivate user (soft delete).

### GET /users/me
Get current user profile.

### PUT /users/me
Update current user profile.

---

## 4. ROLES & PERMISSIONS

### GET /roles
List roles.

### GET /roles/:id
Get role with permissions.

### POST /roles
Create role (Admin).

### PUT /roles/:id
Update role (Admin).

### GET /permissions
List all permissions.

---

## 5. WAREHOUSE ENDPOINTS

### GET /warehouses
List warehouses.

**Query Parameters:**
- `type`: WAREHOUSE | SHOP | DISTRIBUTION
- `status`: ACTIVE | INACTIVE

**Response (200):**
```json
{
  "data": [
    {
      "id": 1,
      "code": "WH-001",
      "name": "Main Warehouse",
      "type": "WAREHOUSE",
      "address": { ... },
      "manager": { "id": 5, "name": "John Doe" },
      "isActive": true,
      "itemCount": 1250,
      "totalValue": 500000.00
    }
  ]
}
```

### POST /warehouses
Create warehouse.

**Request:**
```json
{
  "code": "WH-002",
  "name": "Secondary Warehouse",
  "type": "WAREHOUSE",
  "address": {
    "line1": "123 Industrial Ave",
    "city": "Colombo",
    "country": "Sri Lanka"
  },
  "managerId": 5,
  "phone": "+94112345678",
  "email": "wh2@company.com"
}
```

### GET /warehouses/:id
Get warehouse details.

### PUT /warehouses/:id
Update warehouse.

### GET /warehouses/:id/stock
Get stock levels for warehouse.

### GET /warehouses/:id/movements
Get movements for warehouse.

---

## 6. ITEM ENDPOINTS

### GET /items
List items.

**Query Parameters:**
- `category`: Category ID
- `status`: ACTIVE | INACTIVE | DISCONTINUED
- `warehouse`: Filter by warehouse stock
- `lowStock`: true (items below min level)
- `search`: Search SKU/name
- `barcode`: Search by barcode

**Response (200):**
```json
{
  "data": [
    {
      "id": 1,
      "sku": "ITEM-001",
      "barcode": "1234567890123",
      "name": "Widget A",
      "description": "Standard widget",
      "category": { "id": 5, "name": "Electronics" },
      "unit": { "id": 1, "code": "PCS", "name": "Pieces" },
      "costPrice": 10.00,
      "sellingPrice": 15.00,
      "minStockLevel": 100,
      "maxStockLevel": 1000,
      "totalStock": 500,
      "status": "ACTIVE",
      "isBatchTracked": false,
      "isExpiryTracked": false,
      "imageUrl": "https://...",
      "createdAt": "2023-01-01T00:00:00Z"
    }
  ],
  "pagination": { ... }
}
```

### POST /items
Create item.

**Request:**
```json
{
  "sku": "ITEM-002",
  "barcode": "1234567890124",
  "name": "Widget B",
  "description": "Premium widget",
  "categoryId": 5,
  "uomId": 1,
  "costPrice": 20.00,
  "sellingPrice": 30.00,
  "minStockLevel": 50,
  "maxStockLevel": 500,
  "reorderPoint": 100,
  "reorderQty": 200,
  "isBatchTracked": true,
  "isExpiryTracked": true
}
```

### GET /items/:id
Get item details with stock by warehouse.

**Response (200):**
```json
{
  "data": {
    "id": 1,
    "sku": "ITEM-001",
    "name": "Widget A",
    "stockByWarehouse": [
      {
        "warehouseId": 1,
        "warehouseName": "Main Warehouse",
        "quantity": 300,
        "reserved": 50,
        "available": 250
      },
      {
        "warehouseId": 2,
        "warehouseName": "Shop 1",
        "quantity": 200,
        "reserved": 0,
        "available": 200
      }
    ],
    "batches": [
      {
        "id": 1,
        "batchNumber": "BATCH-001",
        "warehouseId": 1,
        "quantity": 150,
        "expiryDate": "2025-06-30",
        "status": "AVAILABLE"
      }
    ]
  }
}
```

### PUT /items/:id
Update item.

### DELETE /items/:id
Deactivate item.

### GET /items/:id/movements
Get stock movements for item.

### GET /items/:id/price-history
Get price change history.

---

## 7. CATEGORY ENDPOINTS

### GET /categories
List categories (tree structure).

### POST /categories
Create category.

### PUT /categories/:id
Update category.

### DELETE /categories/:id
Delete category (if no items).

---

## 8. SUPPLIER ENDPOINTS

### GET /suppliers
List suppliers.

### POST /suppliers
Create supplier.

### GET /suppliers/:id
Get supplier with purchase history.

### PUT /suppliers/:id
Update supplier.

### GET /suppliers/:id/items
Get items supplied by this supplier.

### GET /suppliers/:id/orders
Get purchase orders for supplier.

---

## 9. CUSTOMER ENDPOINTS

### GET /customers
List customers.

### POST /customers
Create customer.

### GET /customers/:id
Get customer with sales history.

### PUT /customers/:id
Update customer.

### GET /customers/:id/orders
Get sales orders for customer.

### GET /customers/:id/balance
Get outstanding balance.

---

## 10. PURCHASE ORDER ENDPOINTS

### GET /purchase-orders
List purchase orders.

**Query Parameters:**
- `status`: DRAFT | PENDING_APPROVAL | APPROVED | etc.
- `supplier`: Supplier ID
- `warehouse`: Warehouse ID
- `dateFrom`, `dateTo`: Date range

### POST /purchase-orders
Create purchase order.

**Request:**
```json
{
  "supplierId": 1,
  "warehouseId": 1,
  "expectedDate": "2024-02-15",
  "notes": "Urgent order",
  "items": [
    {
      "itemId": 1,
      "quantity": 100,
      "unitCost": 10.00,
      "taxRate": 10
    },
    {
      "itemId": 2,
      "quantity": 50,
      "unitCost": 25.00,
      "taxRate": 10
    }
  ]
}
```

### GET /purchase-orders/:id
Get PO details.

### PUT /purchase-orders/:id
Update PO (only DRAFT status).

### POST /purchase-orders/:id/submit
Submit for approval.

### POST /purchase-orders/:id/approve
Approve PO (Manager+).

### POST /purchase-orders/:id/reject
Reject PO.

### POST /purchase-orders/:id/receive
Receive goods (creates GRN).

**Request:**
```json
{
  "receiptDate": "2024-02-15",
  "items": [
    {
      "poiId": 1,
      "quantity": 100,
      "batchNumber": "BATCH-2024-001",
      "expiryDate": "2025-12-31"
    }
  ],
  "notes": "All items received in good condition"
}
```

### POST /purchase-orders/:id/cancel
Cancel PO.

---

## 11. SALES ORDER ENDPOINTS

### GET /sales-orders
List sales orders.

### POST /sales-orders
Create sales order.

**Request:**
```json
{
  "customerId": 1,
  "warehouseId": 1,
  "deliveryDate": "2024-02-20",
  "shippingAddress": "123 Customer Street",
  "items": [
    {
      "itemId": 1,
      "quantity": 10,
      "unitPrice": 15.00,
      "discountPct": 5
    }
  ]
}
```

### GET /sales-orders/:id
Get SO details.

### PUT /sales-orders/:id
Update SO.

### POST /sales-orders/:id/submit
Submit for approval.

### POST /sales-orders/:id/approve
Approve SO.

### POST /sales-orders/:id/deliver
Record delivery.

**Request:**
```json
{
  "items": [
    {
      "soiId": 1,
      "quantity": 10,
      "batchId": 5
    }
  ],
  "notes": "Delivered to reception"
}
```

### POST /sales-orders/:id/cancel
Cancel SO.

---

## 12. INVENTORY MOVEMENT ENDPOINTS

### GET /inventory/movements
List all movements.

**Query Parameters:**
- `type`: IN | OUT | TRANSFER_IN | TRANSFER_OUT | ADJUSTMENT
- `item`: Item ID
- `warehouse`: Warehouse ID
- `dateFrom`, `dateTo`: Date range

### POST /inventory/opening-stock
Create opening stock entries.

**Request:**
```json
{
  "warehouseId": 1,
  "items": [
    {
      "itemId": 1,
      "quantity": 500,
      "unitCost": 10.00,
      "batchNumber": "OPENING-001",
      "expiryDate": "2025-12-31"
    }
  ]
}
```

### GET /inventory/stock-levels
Get current stock levels.

**Query Parameters:**
- `warehouse`: Warehouse ID
- `item`: Item ID
- `lowStock`: true
- `expiringSoon`: Days (e.g., 30)

---

## 13. TRANSFER ENDPOINTS

### GET /transfers
List transfers.

### POST /transfers
Create transfer request.

**Request:**
```json
{
  "fromWarehouseId": 1,
  "toWarehouseId": 2,
  "items": [
    {
      "itemId": 1,
      "batchId": 5,
      "quantity": 50
    }
  ],
  "notes": "Stock replenishment for Shop 1"
}
```

### GET /transfers/:id
Get transfer details.

### POST /transfers/:id/approve
Approve transfer.

### POST /transfers/:id/ship
Ship transfer (marks IN_TRANSIT).

### POST /transfers/:id/receive
Receive transfer at destination.

**Request:**
```json
{
  "items": [
    {
      "stiId": 1,
      "receivedQty": 50
    }
  ],
  "notes": "All received"
}
```

### POST /transfers/:id/cancel
Cancel transfer.

---

## 14. ADJUSTMENT ENDPOINTS

### GET /adjustments
List adjustments.

### POST /adjustments
Create adjustment.

**Request:**
```json
{
  "warehouseId": 1,
  "adjustmentType": "NEGATIVE",
  "reason": "STOCK_COUNT_VARIANCE",
  "items": [
    {
      "itemId": 1,
      "batchId": 5,
      "quantity": 10,
      "unitCost": 10.00,
      "notes": "Found during stock count"
    }
  ],
  "notes": "Quarterly stock count adjustment"
}
```

### POST /adjustments/:id/approve
Approve adjustment.

### POST /adjustments/:id/cancel
Cancel adjustment.

---

## 15. DASHBOARD ENDPOINTS

### GET /dashboard/summary
Get dashboard summary.

**Response (200):**
```json
{
  "data": {
    "totalItems": 1500,
    "totalStockValue": 2500000.00,
    "lowStockCount": 25,
    "pendingPOCount": 5,
    "pendingSOCount": 12,
    "todayMovements": 45,
    "expiringItemsCount": 10
  }
}
```

### GET /dashboard/stock-value-by-warehouse
Stock value per warehouse.

### GET /dashboard/movements-trend
Movement trends (last 30 days).

### GET /dashboard/top-moving-items
Top 10 fast-moving items.

### GET /dashboard/low-stock-items
Low stock items list.

### GET /dashboard/expiring-items
Items expiring soon.

### GET /dashboard/recent-activities
Recent system activities.

---

## 16. REPORT ENDPOINTS

### GET /reports/stock-on-hand
Stock on hand report.

**Query Parameters:**
- `warehouse`: Warehouse ID (optional)
- `category`: Category ID
- `asOfDate`: Date (default: today)
- `format`: json | csv | pdf

### GET /reports/stock-valuation
Stock valuation report.

**Query Parameters:**
- `method`: FIFO | AVERAGE | STANDARD
- `warehouse`: Warehouse ID

### GET /reports/movement-summary
Movement summary report.

**Query Parameters:**
- `dateFrom`, `dateTo`: Required
- `warehouse`: Optional
- `type`: Movement type

### GET /reports/purchase-summary
Purchase summary report.

### GET /reports/sales-summary
Sales summary report.

### GET /reports/audit-trail
Audit trail report.

**Query Parameters:**
- `dateFrom`, `dateTo`: Required
- `user`: User ID
- `action`: Action type
- `entity`: Entity type

---

## 17. NOTIFICATION ENDPOINTS

### GET /notifications
Get user notifications.

### PUT /notifications/:id/read
Mark as read.

### PUT /notifications/read-all
Mark all as read.

### DELETE /notifications/:id
Delete notification.

---

## 18. SETTINGS ENDPOINTS

### GET /settings
Get system settings (Admin).

### PUT /settings
Update settings.

### GET /settings/sequences
Get number sequences.

### POST /settings/sequences/reset
Reset sequence for new fiscal year.
