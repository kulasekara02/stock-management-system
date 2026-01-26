# Stock Management System - Build Roadmap

## Overview

The project is divided into 8 milestones, each designed to be independently testable and deployable. Each milestone builds upon the previous one.

---

## MILESTONE 1: Authentication & Users

### Deliverables
- [ ] User registration and management
- [ ] JWT authentication with refresh tokens
- [ ] Role-based access control (RBAC)
- [ ] Password policy and reset flow
- [ ] User profile management
- [ ] Login/logout UI

### Database Tables
- roles
- permissions
- role_permissions
- users
- refresh_tokens
- user_warehouses

### API Endpoints
- POST /auth/login
- POST /auth/refresh
- POST /auth/logout
- POST /auth/password/change
- POST /auth/password/forgot
- POST /auth/password/reset
- GET/POST/PUT/DELETE /users
- GET /users/me
- GET /roles
- GET /permissions

### Frontend Pages
- Login page
- Forgot password page
- Reset password page
- User list page (Admin)
- User form page
- User profile page

### Acceptance Criteria
- [ ] User can register and login
- [ ] JWT tokens are issued and refreshed correctly
- [ ] Password reset email is sent
- [ ] Admin can create/edit/delete users
- [ ] Role permissions are enforced on API calls
- [ ] Session expires after inactivity

---

## MILESTONE 2: Items & Warehouses

### Deliverables
- [ ] Category management (hierarchical)
- [ ] Item master management
- [ ] Warehouse/location management
- [ ] Unit of measure management
- [ ] User-warehouse assignment
- [ ] Basic stock level display

### Database Tables
- categories
- units_of_measure
- items
- item_warehouse_settings
- warehouses
- stock_levels (empty initially)

### API Endpoints
- GET/POST/PUT/DELETE /categories
- GET/POST/PUT/DELETE /items
- GET /items/:id
- GET/POST/PUT/DELETE /warehouses
- GET /warehouses/:id
- GET /units-of-measure

### Frontend Pages
- Category list/tree page
- Item list page with filters
- Item detail page
- Item form (create/edit)
- Warehouse list page
- Warehouse detail page
- Warehouse form

### Acceptance Criteria
- [ ] Categories can be created in hierarchy
- [ ] Items can be created with all attributes
- [ ] Items can be assigned to categories
- [ ] Warehouses can be created and managed
- [ ] Users can be assigned to warehouses
- [ ] Item search by SKU/barcode works

---

## MILESTONE 3: Inventory Movements

### Deliverables
- [ ] Opening stock entry
- [ ] Stock-in (manual)
- [ ] Stock-out (manual)
- [ ] Stock level tracking
- [ ] Movement history
- [ ] Batch/lot tracking
- [ ] Negative stock prevention

### Database Tables
- stock_movements
- stock_batches

### API Endpoints
- POST /inventory/opening-stock
- POST /inventory/stock-in
- POST /inventory/stock-out
- GET /inventory/movements
- GET /inventory/stock-levels
- GET /items/:id/stock
- GET /items/:id/movements

### Frontend Pages
- Stock movement list page
- Opening stock entry form
- Manual stock-in form
- Manual stock-out form
- Item stock detail modal
- Batch management page

### Acceptance Criteria
- [ ] Opening stock can be entered per warehouse
- [ ] Stock-in increases quantity
- [ ] Stock-out decreases quantity
- [ ] Negative stock is prevented
- [ ] Movement history is recorded
- [ ] Batches can be created and tracked
- [ ] Stock levels update in real-time

---

## MILESTONE 4: Purchase Orders

### Deliverables
- [ ] Supplier management
- [ ] Purchase order creation
- [ ] PO approval workflow
- [ ] Goods receipt (from PO)
- [ ] Partial receiving support
- [ ] PO status tracking

### Database Tables
- suppliers
- purchase_orders
- purchase_order_items
- goods_receipt_notes
- goods_receipt_items

### API Endpoints
- GET/POST/PUT/DELETE /suppliers
- GET /suppliers/:id
- GET/POST/PUT /purchase-orders
- GET /purchase-orders/:id
- POST /purchase-orders/:id/submit
- POST /purchase-orders/:id/approve
- POST /purchase-orders/:id/reject
- POST /purchase-orders/:id/receive
- POST /purchase-orders/:id/cancel

### Frontend Pages
- Supplier list page
- Supplier form
- Supplier detail page
- PO list page with filters
- PO create/edit form
- PO detail page
- PO approval page
- Goods receipt form

### Acceptance Criteria
- [ ] Suppliers can be created and managed
- [ ] PO can be created with line items
- [ ] PO requires approval (Manager+)
- [ ] Approved PO can be received
- [ ] Partial receiving works correctly
- [ ] Stock increases on receipt
- [ ] PO status updates correctly

---

## MILESTONE 5: Sales Orders

### Deliverables
- [ ] Customer management
- [ ] Sales order creation
- [ ] SO approval workflow
- [ ] Stock reservation
- [ ] Goods delivery (from SO)
- [ ] Partial delivery support
- [ ] SO status tracking

### Database Tables
- customers
- sales_orders
- sales_order_items

### API Endpoints
- GET/POST/PUT/DELETE /customers
- GET /customers/:id
- GET/POST/PUT /sales-orders
- GET /sales-orders/:id
- POST /sales-orders/:id/submit
- POST /sales-orders/:id/approve
- POST /sales-orders/:id/reject
- POST /sales-orders/:id/deliver
- POST /sales-orders/:id/cancel

### Frontend Pages
- Customer list page
- Customer form
- Customer detail page
- SO list page with filters
- SO create/edit form
- SO detail page
- SO approval page
- Delivery form
- Stock availability check

### Acceptance Criteria
- [ ] Customers can be created and managed
- [ ] SO can be created with line items
- [ ] SO shows stock availability
- [ ] Stock is reserved on SO approval
- [ ] Delivery reduces stock and reservation
- [ ] Partial delivery works correctly
- [ ] FIFO/FEFO batch selection works

---

## MILESTONE 6: Dashboard & Alerts

### Deliverables
- [ ] Admin dashboard
- [ ] Manager dashboard
- [ ] Staff dashboard
- [ ] KPI widgets
- [ ] Charts and visualizations
- [ ] Low stock alerts
- [ ] Expiry alerts
- [ ] Notification system

### Database Tables
- notifications
- system_settings

### API Endpoints
- GET /dashboard/summary
- GET /dashboard/stock-value-by-warehouse
- GET /dashboard/movements-trend
- GET /dashboard/top-moving-items
- GET /dashboard/low-stock-items
- GET /dashboard/expiring-items
- GET /dashboard/recent-activities
- GET /notifications
- PUT /notifications/:id/read
- GET /settings

### Frontend Pages
- Dashboard page (role-specific)
- Notifications dropdown
- Notification settings
- System settings page (Admin)

### Acceptance Criteria
- [ ] Dashboard shows relevant KPIs
- [ ] Charts display correctly
- [ ] Low stock items are highlighted
- [ ] Expiring items are shown
- [ ] Recent activities are logged
- [ ] Notifications appear in UI
- [ ] Dashboard refreshes automatically

---

## MILESTONE 7: Reports

### Deliverables
- [ ] Stock on hand report
- [ ] Stock valuation report
- [ ] Movement report
- [ ] Purchase summary report
- [ ] Sales summary report
- [ ] Audit trail report
- [ ] CSV/Excel/PDF export

### Database Tables
- audit_logs

### API Endpoints
- GET /reports/stock-on-hand
- GET /reports/stock-valuation
- GET /reports/movement-summary
- GET /reports/purchase-summary
- GET /reports/sales-summary
- GET /reports/audit-trail
- POST /reports/export

### Frontend Pages
- Report list page
- Report viewer with filters
- Export options
- Scheduled reports page (optional)

### Acceptance Criteria
- [ ] All reports generate correctly
- [ ] Filters work as expected
- [ ] Export to CSV works
- [ ] Export to Excel works
- [ ] Export to PDF works
- [ ] Large reports are handled asynchronously
- [ ] Audit trail captures all changes

---

## MILESTONE 8: Advanced Features & Hardening

### Deliverables
- [ ] Stock transfers between warehouses
- [ ] Stock adjustments
- [ ] Returns handling
- [ ] Currency exchange integration
- [ ] Barcode/QR support (optional)
- [ ] Performance optimization
- [ ] Security hardening
- [ ] Documentation

### Database Tables
- stock_transfers
- stock_transfer_items
- stock_adjustments
- stock_adjustment_items
- exchange_rates

### API Endpoints
- GET/POST /transfers
- POST /transfers/:id/approve
- POST /transfers/:id/ship
- POST /transfers/:id/receive
- GET/POST /adjustments
- POST /adjustments/:id/approve
- GET /exchange/rates

### Frontend Pages
- Transfer list page
- Transfer create form
- Transfer detail page
- Adjustment list page
- Adjustment form
- Barcode scanner integration

### Acceptance Criteria
- [ ] Transfers work between warehouses
- [ ] Transfer approval flow works
- [ ] In-transit stock is tracked
- [ ] Adjustments can be created and approved
- [ ] Returns increase/decrease stock correctly
- [ ] Currency conversion works
- [ ] Application passes security scan
- [ ] Load testing passes requirements

---

## Timeline Summary

| Milestone | Duration | Dependencies |
|-----------|----------|--------------|
| M1: Auth & Users | Week 1-2 | None |
| M2: Items & Warehouses | Week 3-4 | M1 |
| M3: Inventory Movements | Week 5-6 | M2 |
| M4: Purchase Orders | Week 7-8 | M3 |
| M5: Sales Orders | Week 9-10 | M3, M4 |
| M6: Dashboard & Alerts | Week 11-12 | M3, M4, M5 |
| M7: Reports | Week 13-14 | M6 |
| M8: Advanced & Hardening | Week 15-16 | M7 |

---

## Risk Register

| Risk | Impact | Mitigation |
|------|--------|------------|
| Oracle connection issues | High | Early testing, connection pooling |
| Complex inventory logic | High | Thorough unit testing, staged rollout |
| Performance with large data | Medium | Indexing, caching, pagination |
| Security vulnerabilities | High | Security review, penetration testing |
| Scope creep | Medium | Strict milestone boundaries |
