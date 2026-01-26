# Stock Management System - Testing Strategy

## 1. TESTING OVERVIEW

### Test Pyramid

```
                    ┌───────────┐
                    │    E2E    │  Few, Slow, Expensive
                    │   Tests   │
                   ┌┴───────────┴┐
                   │ Integration │  Some, Medium
                   │    Tests    │
                  ┌┴─────────────┴┐
                  │  Unit Tests   │  Many, Fast, Cheap
                  └───────────────┘
```

### Coverage Targets

| Layer | Target | Minimum |
|-------|--------|---------|
| Unit Tests | 80% | 70% |
| Integration Tests | 60% | 50% |
| E2E Tests | Critical paths | N/A |

---

## 2. TEST MATRIX

### Backend (Node.js API)

| Module | Unit Tests | Integration Tests | E2E Tests |
|--------|:----------:|:-----------------:|:---------:|
| **Auth** | | | |
| - Login | ✓ | ✓ | ✓ |
| - Token refresh | ✓ | ✓ | ✓ |
| - Password reset | ✓ | ✓ | - |
| - RBAC guards | ✓ | ✓ | ✓ |
| **Users** | | | |
| - CRUD operations | ✓ | ✓ | - |
| - Role assignment | ✓ | ✓ | - |
| - Warehouse access | ✓ | ✓ | - |
| **Items** | | | |
| - CRUD operations | ✓ | ✓ | ✓ |
| - Category association | ✓ | ✓ | - |
| - Barcode lookup | ✓ | ✓ | - |
| **Warehouses** | | | |
| - CRUD operations | ✓ | ✓ | - |
| - Stock summary | ✓ | ✓ | - |
| **Suppliers** | | | |
| - CRUD operations | ✓ | ✓ | - |
| - Purchase history | ✓ | ✓ | - |
| **Customers** | | | |
| - CRUD operations | ✓ | ✓ | - |
| - Sales history | ✓ | ✓ | - |
| **Purchase Orders** | | | |
| - Create PO | ✓ | ✓ | ✓ |
| - Submit for approval | ✓ | ✓ | ✓ |
| - Approve/Reject | ✓ | ✓ | ✓ |
| - Receive goods | ✓ | ✓ | ✓ |
| - Partial receiving | ✓ | ✓ | - |
| **Sales Orders** | | | |
| - Create SO | ✓ | ✓ | ✓ |
| - Stock reservation | ✓ | ✓ | ✓ |
| - Delivery | ✓ | ✓ | ✓ |
| - Partial delivery | ✓ | ✓ | - |
| **Inventory** | | | |
| - Stock in | ✓ | ✓ | ✓ |
| - Stock out | ✓ | ✓ | ✓ |
| - Negative stock prevention | ✓ | ✓ | ✓ |
| - Batch/lot tracking | ✓ | ✓ | - |
| - FIFO/FEFO selection | ✓ | ✓ | - |
| **Transfers** | | | |
| - Create transfer | ✓ | ✓ | ✓ |
| - Ship/Receive | ✓ | ✓ | ✓ |
| - In-transit tracking | ✓ | ✓ | - |
| **Adjustments** | | | |
| - Create adjustment | ✓ | ✓ | - |
| - Approval workflow | ✓ | ✓ | - |
| **Reports** | | | |
| - Stock on hand | ✓ | ✓ | - |
| - Stock valuation | ✓ | ✓ | - |
| - Movement report | ✓ | ✓ | - |
| **Dashboard** | | | |
| - KPI calculations | ✓ | ✓ | - |
| - Alerts | ✓ | ✓ | - |

### Frontend (React)

| Module | Component Tests | Integration Tests | E2E Tests |
|--------|:---------------:|:-----------------:|:---------:|
| **Auth** | | | |
| - Login form | ✓ | ✓ | ✓ |
| - Auth context | ✓ | ✓ | - |
| - Protected routes | ✓ | ✓ | ✓ |
| **Dashboard** | | | |
| - KPI cards | ✓ | - | - |
| - Charts | ✓ | - | - |
| - Alert widgets | ✓ | ✓ | - |
| **Tables** | | | |
| - Data table | ✓ | - | - |
| - Pagination | ✓ | - | - |
| - Sorting/Filtering | ✓ | - | - |
| **Forms** | | | |
| - Item form | ✓ | ✓ | - |
| - PO form | ✓ | ✓ | ✓ |
| - SO form | ✓ | ✓ | ✓ |
| - Validation | ✓ | - | - |
| **Navigation** | | | |
| - Sidebar | ✓ | - | - |
| - Breadcrumbs | ✓ | - | - |
| - Permission-based menu | ✓ | ✓ | - |

---

## 3. UNIT TESTING

### 3.1 Backend Unit Tests (Jest)

#### Configuration
```typescript
// jest.config.js
module.exports = {
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: 'src',
  testRegex: '.*\\.spec\\.ts$',
  transform: {
    '^.+\\.(t|j)s$': 'ts-jest',
  },
  collectCoverageFrom: ['**/*.(t|j)s'],
  coverageDirectory: '../coverage',
  testEnvironment: 'node',
  moduleNameMapper: {
    '^@modules/(.*)$': '<rootDir>/modules/$1',
    '^@common/(.*)$': '<rootDir>/common/$1',
    '^@config/(.*)$': '<rootDir>/config/$1',
  },
};
```

#### Example: Service Unit Test
```typescript
// items.service.spec.ts
describe('ItemsService', () => {
  let service: ItemsService;
  let repository: MockType<Repository<Item>>;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        ItemsService,
        {
          provide: getRepositoryToken(Item),
          useFactory: repositoryMockFactory,
        },
      ],
    }).compile();

    service = module.get<ItemsService>(ItemsService);
    repository = module.get(getRepositoryToken(Item));
  });

  describe('create', () => {
    it('should create an item with valid data', async () => {
      const dto: CreateItemDto = {
        sku: 'TEST-001',
        name: 'Test Item',
        categoryId: 1,
        uomId: 1,
      };

      repository.save.mockResolvedValue({ id: 1, ...dto });

      const result = await service.create(dto);

      expect(result.sku).toBe(dto.sku);
      expect(repository.save).toHaveBeenCalledWith(expect.objectContaining(dto));
    });

    it('should throw on duplicate SKU', async () => {
      repository.save.mockRejectedValue({ code: 'ORA-00001' });

      await expect(service.create({ sku: 'EXISTING' }))
        .rejects
        .toThrow(ConflictException);
    });
  });

  describe('findOne', () => {
    it('should return item by id', async () => {
      const item = { id: 1, sku: 'TEST-001' };
      repository.findOne.mockResolvedValue(item);

      const result = await service.findOne(1);

      expect(result).toEqual(item);
    });

    it('should throw NotFoundException if not found', async () => {
      repository.findOne.mockResolvedValue(null);

      await expect(service.findOne(999))
        .rejects
        .toThrow(NotFoundException);
    });
  });
});
```

#### Example: Guard Unit Test
```typescript
// permission.guard.spec.ts
describe('PermissionGuard', () => {
  let guard: PermissionGuard;
  let reflector: Reflector;

  beforeEach(() => {
    reflector = new Reflector();
    guard = new PermissionGuard(reflector);
  });

  it('should allow access when user has required permission', () => {
    const context = createMockContext({
      user: { permissions: ['items:create'] },
    });
    jest.spyOn(reflector, 'get').mockReturnValue(['items:create']);

    expect(guard.canActivate(context)).toBe(true);
  });

  it('should deny access when user lacks permission', () => {
    const context = createMockContext({
      user: { permissions: ['items:read'] },
    });
    jest.spyOn(reflector, 'get').mockReturnValue(['items:create']);

    expect(guard.canActivate(context)).toBe(false);
  });
});
```

### 3.2 Frontend Unit Tests (Vitest + React Testing Library)

#### Configuration
```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    coverage: {
      reporter: ['text', 'json', 'html'],
      exclude: ['node_modules/', 'src/test/'],
    },
  },
});
```

#### Example: Component Test
```typescript
// ItemForm.test.tsx
describe('ItemForm', () => {
  it('renders all required fields', () => {
    render(<ItemForm onSubmit={jest.fn()} />);

    expect(screen.getByLabelText(/SKU/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Category/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Save/i })).toBeInTheDocument();
  });

  it('shows validation errors for empty required fields', async () => {
    render(<ItemForm onSubmit={jest.fn()} />);

    fireEvent.click(screen.getByRole('button', { name: /Save/i }));

    await waitFor(() => {
      expect(screen.getByText(/SKU is required/i)).toBeInTheDocument();
      expect(screen.getByText(/Name is required/i)).toBeInTheDocument();
    });
  });

  it('calls onSubmit with form data', async () => {
    const onSubmit = jest.fn();
    render(<ItemForm onSubmit={onSubmit} />);

    fireEvent.change(screen.getByLabelText(/SKU/i), {
      target: { value: 'TEST-001' },
    });
    fireEvent.change(screen.getByLabelText(/Name/i), {
      target: { value: 'Test Item' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Save/i }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        sku: 'TEST-001',
        name: 'Test Item',
      });
    });
  });
});
```

---

## 4. INTEGRATION TESTING

### 4.1 Backend Integration Tests

#### Database Setup
```typescript
// test/integration/setup.ts
import { DataSource } from 'typeorm';

let testDataSource: DataSource;

beforeAll(async () => {
  testDataSource = new DataSource({
    type: 'oracle',
    host: process.env.TEST_DB_HOST,
    port: parseInt(process.env.TEST_DB_PORT),
    username: process.env.TEST_DB_USER,
    password: process.env.TEST_DB_PASSWORD,
    serviceName: process.env.TEST_DB_SERVICE,
    entities: ['src/**/*.entity.ts'],
    synchronize: false,
  });

  await testDataSource.initialize();
});

afterAll(async () => {
  await testDataSource.destroy();
});

beforeEach(async () => {
  // Clean test data
  await testDataSource.query('DELETE FROM stock_movements WHERE 1=1');
  await testDataSource.query('DELETE FROM stock_levels WHERE 1=1');
  // ... more cleanup
});
```

#### Example: PO Workflow Integration Test
```typescript
// purchase-order.integration.spec.ts
describe('Purchase Order Workflow (Integration)', () => {
  let app: INestApplication;
  let jwtToken: string;

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = module.createNestApplication();
    await app.init();

    // Login to get token
    const loginResponse = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ username: 'manager', password: 'test123' });

    jwtToken = loginResponse.body.data.accessToken;
  });

  it('should complete full PO workflow', async () => {
    // 1. Create PO
    const createResponse = await request(app.getHttpServer())
      .post('/purchase-orders')
      .set('Authorization', `Bearer ${jwtToken}`)
      .send({
        supplierId: 1,
        warehouseId: 1,
        items: [{ itemId: 1, quantity: 100, unitCost: 10 }],
      });

    expect(createResponse.status).toBe(201);
    const poId = createResponse.body.data.id;

    // 2. Submit for approval
    const submitResponse = await request(app.getHttpServer())
      .post(`/purchase-orders/${poId}/submit`)
      .set('Authorization', `Bearer ${jwtToken}`);

    expect(submitResponse.status).toBe(200);
    expect(submitResponse.body.data.status).toBe('PENDING_APPROVAL');

    // 3. Approve
    const approveResponse = await request(app.getHttpServer())
      .post(`/purchase-orders/${poId}/approve`)
      .set('Authorization', `Bearer ${jwtToken}`);

    expect(approveResponse.status).toBe(200);
    expect(approveResponse.body.data.status).toBe('APPROVED');

    // 4. Receive goods
    const receiveResponse = await request(app.getHttpServer())
      .post(`/purchase-orders/${poId}/receive`)
      .set('Authorization', `Bearer ${jwtToken}`)
      .send({
        items: [{ poiId: 1, quantity: 100, batchNumber: 'BATCH-001' }],
      });

    expect(receiveResponse.status).toBe(200);
    expect(receiveResponse.body.data.status).toBe('RECEIVED');

    // 5. Verify stock increased
    const stockResponse = await request(app.getHttpServer())
      .get('/inventory/stock-levels?itemId=1&warehouseId=1')
      .set('Authorization', `Bearer ${jwtToken}`);

    expect(stockResponse.body.data[0].quantity).toBe(100);
  });
});
```

---

## 5. END-TO-END TESTING

### 5.1 Playwright Configuration

```typescript
// playwright.config.ts
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'pnpm dev',
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
  },
});
```

### 5.2 E2E Test Example

```typescript
// e2e/purchase-order.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Purchase Order E2E', () => {
  test.beforeEach(async ({ page }) => {
    // Login
    await page.goto('/login');
    await page.fill('[name="username"]', 'manager');
    await page.fill('[name="password"]', 'test123');
    await page.click('button[type="submit"]');
    await page.waitForURL('/dashboard');
  });

  test('create and approve purchase order', async ({ page }) => {
    // Navigate to PO list
    await page.click('text=Purchase Orders');
    await page.waitForURL('/purchase-orders');

    // Click create new
    await page.click('text=New Purchase Order');

    // Fill form
    await page.selectOption('[name="supplierId"]', '1');
    await page.selectOption('[name="warehouseId"]', '1');

    // Add line item
    await page.click('text=Add Item');
    await page.selectOption('[name="items.0.itemId"]', '1');
    await page.fill('[name="items.0.quantity"]', '100');
    await page.fill('[name="items.0.unitCost"]', '10.00');

    // Submit
    await page.click('text=Create');
    await expect(page.locator('text=Purchase order created')).toBeVisible();

    // Submit for approval
    await page.click('text=Submit for Approval');
    await expect(page.locator('text=Status: Pending Approval')).toBeVisible();

    // Approve
    await page.click('text=Approve');
    await expect(page.locator('text=Status: Approved')).toBeVisible();
  });
});
```

---

## 6. TEST DATA STRATEGY

### 6.1 Test Fixtures

```typescript
// test/fixtures/items.fixture.ts
export const testItems = [
  {
    sku: 'TEST-ITEM-001',
    name: 'Test Widget A',
    categoryId: 1,
    uomId: 1,
    costPrice: 10.00,
    sellingPrice: 15.00,
    minStockLevel: 100,
  },
  {
    sku: 'TEST-ITEM-002',
    name: 'Test Widget B',
    categoryId: 1,
    uomId: 1,
    costPrice: 20.00,
    sellingPrice: 30.00,
    minStockLevel: 50,
    isBatchTracked: true,
  },
];

export const testUsers = [
  { username: 'admin', role: 'ADMIN', warehouses: [1, 2, 3] },
  { username: 'manager', role: 'MANAGER', warehouses: [1] },
  { username: 'staff', role: 'STAFF', warehouses: [1] },
  { username: 'auditor', role: 'AUDITOR', warehouses: [1, 2, 3] },
];
```

### 6.2 Database Seeding for Tests

```typescript
// test/seed.ts
async function seedTestDatabase() {
  // 1. Create roles
  await createRoles(['ADMIN', 'MANAGER', 'STAFF', 'AUDITOR']);

  // 2. Create test users
  await createUsers(testUsers);

  // 3. Create categories
  await createCategories(['Electronics', 'Consumables']);

  // 4. Create warehouses
  await createWarehouses(['Main Warehouse', 'Shop 1']);

  // 5. Create items
  await createItems(testItems);

  // 6. Create initial stock
  await createStockLevels([
    { itemId: 1, warehouseId: 1, quantity: 500 },
    { itemId: 2, warehouseId: 1, quantity: 200 },
  ]);
}
```

---

## 7. RUNNING TESTS

### Commands

```bash
# Unit tests
pnpm --filter api test              # Run API unit tests
pnpm --filter web test              # Run Web unit tests

# With coverage
pnpm --filter api test:cov          # API with coverage
pnpm --filter web test:cov          # Web with coverage

# Watch mode
pnpm --filter api test:watch        # Watch API tests

# Integration tests
pnpm --filter api test:integration  # Run integration tests

# E2E tests
pnpm test:e2e                       # Run Playwright E2E

# All tests
pnpm test:all                       # Run everything
```

### CI Integration

```yaml
# Part of CI workflow
- name: Run all tests
  run: |
    pnpm --filter api test:cov
    pnpm --filter web test:cov
    pnpm test:e2e

- name: Check coverage threshold
  run: |
    API_COV=$(cat apps/api/coverage/coverage-summary.json | jq '.total.lines.pct')
    if (( $(echo "$API_COV < 70" | bc -l) )); then
      echo "API coverage below 70%: $API_COV"
      exit 1
    fi
```
