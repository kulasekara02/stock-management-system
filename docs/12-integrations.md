# Stock Management System - External Integrations

## 1. CURRENCY EXCHANGE RATES

### 1.1 Purpose
Convert stock values and prices for multi-currency operations.

### 1.2 Provider Selection

| Provider | Free Tier | Update Frequency | Reliability |
|----------|-----------|------------------|-------------|
| **exchangerate.host** | 1000 req/month | Daily | High |
| Open Exchange Rates | 1000 req/month | Hourly | High |
| Fixer.io | 100 req/month | Daily | Medium |
| CurrencyLayer | 100 req/month | Daily | High |

**Selected: exchangerate.host** - Best free tier, no API key required for basic usage.

### 1.3 API Integration Design

#### Configuration
```env
EXCHANGE_API_URL=https://api.exchangerate.host
EXCHANGE_API_KEY=optional_key_for_premium
BASE_CURRENCY=USD
SUPPORTED_CURRENCIES=USD,EUR,GBP,LKR,INR,AUD
```

#### Internal Endpoints

**GET /api/v1/exchange/rates**
```json
{
  "data": {
    "base": "USD",
    "date": "2024-01-15",
    "rates": {
      "EUR": 0.9234,
      "GBP": 0.7891,
      "LKR": 325.50,
      "INR": 83.12
    },
    "lastUpdated": "2024-01-15T06:00:00Z"
  }
}
```

**GET /api/v1/exchange/convert**
Query: `?from=USD&to=EUR&amount=1000`
```json
{
  "data": {
    "from": "USD",
    "to": "EUR",
    "amount": 1000,
    "result": 923.40,
    "rate": 0.9234
  }
}
```

### 1.4 Caching Strategy

```
┌─────────────────────────────────────────────────────────────┐
│                    CACHING ARCHITECTURE                      │
└─────────────────────────────────────────────────────────────┘

External API ──────────────────────────────────────────────────
     │
     │ Daily at 06:00 UTC
     ▼
┌─────────────┐
│  Scheduled  │
│    Job      │
└──────┬──────┘
       │
       ▼
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Redis     │────>│   Oracle    │     │    API      │
│   Cache     │     │   (Backup)  │     │  Response   │
│   (1 day)   │     │             │     │             │
└─────────────┘     └─────────────┘     └─────────────┘
```

#### Cache Configuration
- **Redis Key**: `exchange_rates:{base_currency}`
- **TTL**: 24 hours
- **Backup**: Stored in Oracle `exchange_rates` table
- **Staleness Policy**: Serve stale data for up to 48 hours if API fails

### 1.5 Scheduled Refresh

```typescript
// Cron job: Every day at 06:00 UTC
@Cron('0 6 * * *')
async refreshExchangeRates() {
    try {
        const rates = await this.fetchFromExternalAPI();
        await this.cacheToRedis(rates);
        await this.persistToDatabase(rates);
        this.logger.info('Exchange rates refreshed successfully');
    } catch (error) {
        this.logger.error('Failed to refresh exchange rates', error);
        await this.notifyAdmins('Exchange rate refresh failed');
    }
}
```

### 1.6 Fallback Strategy

```
1. Try Redis cache (primary)
   └─> If found and not stale, return
   └─> If found but stale, return with warning header

2. Try Oracle database (secondary)
   └─> Return most recent rates with warning

3. Try external API directly (tertiary)
   └─> On success, update cache
   └─> On failure, proceed to step 4

4. Use hardcoded fallback rates (last resort)
   └─> Log error, alert admins
   └─> Return with error flag
```

### 1.7 Usage in System

#### Stock Valuation Reports
```typescript
async getStockValuation(warehouseId: number, currency: string) {
    const stockData = await this.getStockData(warehouseId);
    const rates = await this.exchangeService.getRates();

    return stockData.map(item => ({
        ...item,
        valueInBaseCurrency: item.value,
        valueInTargetCurrency: item.value * rates[currency],
        exchangeRate: rates[currency],
        rateDate: rates.date
    }));
}
```

#### Multi-Currency Sales
- Display prices in customer's preferred currency
- Record transactions in base currency
- Show converted amounts on invoices

---

## 2. FINANCIAL STOCK PRICES (Optional)

### 2.1 Purpose
Track market stock prices for companies/commodities related to inventory.

### 2.2 Provider Selection

| Provider | Free Tier | Features | Rate Limit |
|----------|-----------|----------|------------|
| **Alpha Vantage** | 5 req/min, 500/day | Quotes, History | Good |
| Finnhub | 60 req/min | Real-time, News | Good |
| Yahoo Finance | Unofficial | Full data | Unreliable |
| IEX Cloud | 50K msg/month | Full data | Good |

**Selected: Alpha Vantage** - Reliable free tier with good data coverage.

### 2.3 API Integration Design

#### Configuration
```env
STOCK_API_URL=https://www.alphavantage.co/query
STOCK_API_KEY=your_api_key_here
TRACKED_SYMBOLS=AAPL,MSFT,GOOGL,AMZN
```

#### Internal Endpoints

**GET /api/v1/stocks/search**
Query: `?keywords=apple`
```json
{
  "data": [
    {
      "symbol": "AAPL",
      "name": "Apple Inc",
      "type": "Equity",
      "region": "United States",
      "currency": "USD"
    }
  ]
}
```

**GET /api/v1/stocks/quote/:symbol**
```json
{
  "data": {
    "symbol": "AAPL",
    "name": "Apple Inc",
    "price": 185.92,
    "change": 2.45,
    "changePercent": 1.34,
    "volume": 45678900,
    "previousClose": 183.47,
    "lastUpdated": "2024-01-15T16:00:00Z"
  }
}
```

**GET /api/v1/stocks/history/:symbol**
Query: `?period=1M` (1D, 1W, 1M, 3M, 1Y)
```json
{
  "data": {
    "symbol": "AAPL",
    "history": [
      { "date": "2024-01-15", "open": 183.50, "high": 186.00, "low": 182.80, "close": 185.92, "volume": 45678900 },
      { "date": "2024-01-14", "open": 182.00, "high": 184.00, "low": 181.50, "close": 183.47, "volume": 38234500 }
    ]
  }
}
```

### 2.4 Caching and Rate Limit Handling

#### Cache Strategy
- **Quote data**: 1-minute TTL (near real-time during market hours)
- **History data**: 1-hour TTL
- **Search results**: 24-hour TTL

#### Rate Limit Queue
```typescript
class StockApiQueue {
    private queue: Array<() => Promise<any>> = [];
    private processing = false;
    private requestsThisMinute = 0;
    private lastMinuteReset = Date.now();

    async enqueue<T>(request: () => Promise<T>): Promise<T> {
        return new Promise((resolve, reject) => {
            this.queue.push(async () => {
                try {
                    const result = await request();
                    resolve(result);
                } catch (error) {
                    reject(error);
                }
            });
            this.processQueue();
        });
    }

    private async processQueue() {
        if (this.processing || this.queue.length === 0) return;
        this.processing = true;

        while (this.queue.length > 0) {
            // Reset counter every minute
            if (Date.now() - this.lastMinuteReset > 60000) {
                this.requestsThisMinute = 0;
                this.lastMinuteReset = Date.now();
            }

            // Wait if rate limited
            if (this.requestsThisMinute >= 5) {
                await this.sleep(60000 - (Date.now() - this.lastMinuteReset));
                continue;
            }

            const request = this.queue.shift();
            if (request) {
                this.requestsThisMinute++;
                await request();
            }
        }

        this.processing = false;
    }
}
```

### 2.5 Dashboard Widget

```
┌────────────────────────────────────────────────┐
│  MARKET OVERVIEW                    [Settings] │
├────────────────────────────────────────────────┤
│  AAPL    $185.92   ▲ +1.34%   [Sparkline]     │
│  MSFT    $389.45   ▲ +0.89%   [Sparkline]     │
│  GOOGL   $141.23   ▼ -0.45%   [Sparkline]     │
│  AMZN    $155.67   ▲ +2.12%   [Sparkline]     │
├────────────────────────────────────────────────┤
│  Last updated: 2 minutes ago    [Refresh]      │
└────────────────────────────────────────────────┘
```

---

## 3. DATABASE TABLES FOR INTEGRATIONS

```sql
-- Exchange Rates History
CREATE TABLE exchange_rates (
    rate_id         NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    base_currency   VARCHAR2(3) NOT NULL,
    target_currency VARCHAR2(3) NOT NULL,
    rate            NUMBER(15,6) NOT NULL,
    rate_date       DATE NOT NULL,
    source          VARCHAR2(50),
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_exchange_rate UNIQUE (base_currency, target_currency, rate_date)
);

CREATE INDEX idx_exchange_rates_date ON exchange_rates(rate_date);

-- Stock Prices History (Optional)
CREATE TABLE stock_prices (
    price_id        NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    symbol          VARCHAR2(10) NOT NULL,
    price_date      DATE NOT NULL,
    open_price      NUMBER(15,4),
    high_price      NUMBER(15,4),
    low_price       NUMBER(15,4),
    close_price     NUMBER(15,4),
    volume          NUMBER,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_stock_price UNIQUE (symbol, price_date)
);

CREATE INDEX idx_stock_prices_symbol ON stock_prices(symbol);
CREATE INDEX idx_stock_prices_date ON stock_prices(price_date);

-- Tracked Symbols Configuration
CREATE TABLE tracked_symbols (
    symbol_id       NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    symbol          VARCHAR2(10) NOT NULL UNIQUE,
    name            VARCHAR2(200),
    is_active       NUMBER(1) DEFAULT 1,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 4. ERROR HANDLING

### Integration Error Types

| Error | HTTP Status | Action |
|-------|-------------|--------|
| Rate Limited | 429 | Queue request, return cached |
| API Down | 503 | Return cached with warning |
| Invalid Response | 500 | Log, return cached |
| Network Error | 503 | Retry 3x, then cached |

### Error Response Format
```json
{
  "success": true,
  "data": { ... },
  "meta": {
    "fromCache": true,
    "cacheAge": 3600,
    "warning": "Using cached data due to API unavailability"
  }
}
```
