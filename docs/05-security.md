# Stock Management System - Security Design

## 1. AUTHENTICATION

### 1.1 JWT Configuration
- [ ] Access Token
  - Algorithm: RS256 (RSA + SHA-256)
  - Expiry: 15 minutes
  - Payload: userId, username, role, warehouses, permissions
  - Stored: Memory only (never localStorage)

- [ ] Refresh Token
  - Algorithm: RS256
  - Expiry: 7 days
  - Stored: HttpOnly cookie + database
  - Rotation: New token on each refresh
  - Revocation: On logout, password change, suspicious activity

### 1.2 Token Storage
```
Access Token:  Memory (React state/context)
Refresh Token: HttpOnly, Secure, SameSite=Strict cookie
```

### 1.3 Token Refresh Flow
1. Access token expires → 401 response
2. Axios interceptor catches 401
3. Call /auth/refresh with refresh token cookie
4. Server validates, rotates refresh token
5. Return new access token
6. Retry original request

---

## 2. PASSWORD POLICY

### 2.1 Requirements
- [ ] Minimum length: 12 characters
- [ ] Maximum length: 128 characters
- [ ] Must contain: uppercase, lowercase, number, special character
- [ ] Cannot contain username or email
- [ ] Cannot be in common password list (top 10,000)
- [ ] Cannot match last 5 passwords

### 2.2 Password Hashing
- [ ] Algorithm: bcrypt
- [ ] Cost factor: 12 rounds
- [ ] Salt: auto-generated per password

### 2.3 Password Reset
- [ ] Reset token: cryptographically random, 64 characters
- [ ] Token expiry: 1 hour
- [ ] Single use only
- [ ] Rate limit: 3 requests per hour per email

---

## 3. RATE LIMITING

### 3.1 Global Limits
| Endpoint | Limit | Window |
|----------|-------|--------|
| All endpoints | 1000 req | 1 minute |
| /auth/login | 5 req | 1 minute |
| /auth/password/* | 3 req | 1 hour |
| /reports/* | 10 req | 1 minute |
| File uploads | 20 req | 1 hour |

### 3.2 Implementation
- [ ] Redis-based sliding window
- [ ] Key format: `ratelimit:{ip}:{endpoint}`
- [ ] Response headers: X-RateLimit-Limit, X-RateLimit-Remaining, X-RateLimit-Reset
- [ ] 429 response with Retry-After header

---

## 4. ROLE-BASED ACCESS CONTROL (RBAC)

### 4.1 Role Hierarchy
```
ADMIN > MANAGER > STAFF
AUDITOR (read-only, parallel)
```

### 4.2 Permission Matrix

| Resource | Action | Admin | Manager | Staff | Auditor |
|----------|--------|-------|---------|-------|---------|
| Users | Create | ✓ | - | - | - |
| Users | Read | ✓ | Own | Own | ✓ |
| Users | Update | ✓ | - | Own | - |
| Users | Delete | ✓ | - | - | - |
| Items | Create | ✓ | ✓ | - | - |
| Items | Read | ✓ | ✓ | ✓ | ✓ |
| Items | Update | ✓ | ✓ | - | - |
| Items | Delete | ✓ | - | - | - |
| PO | Create | ✓ | ✓ | ✓ | - |
| PO | Approve | ✓ | ✓ | - | - |
| PO | Cancel | ✓ | ✓ | - | - |
| SO | Create | ✓ | ✓ | ✓ | - |
| SO | Approve | ✓ | ✓ | - | - |
| Transfer | Approve | ✓ | ✓ | - | - |
| Adjustment | Approve | ✓ | ✓ | - | - |
| Reports | Generate | ✓ | ✓ | Limited | ✓ |
| Audit Logs | Read | ✓ | Own | Own | ✓ |
| Settings | Manage | ✓ | - | - | - |

### 4.3 Warehouse-Level Access
- [ ] Users assigned to specific warehouses
- [ ] Manager can only access assigned warehouses
- [ ] Staff can only perform operations in assigned warehouses
- [ ] Admin has access to all warehouses

### 4.4 Implementation
```typescript
// Guard decorator
@Permissions('items', 'create')
@Warehouses() // Check warehouse access
async createItem() { }
```

---

## 5. INPUT VALIDATION

### 5.1 Validation Rules

| Field Type | Validation |
|------------|------------|
| Email | RFC 5322 format, max 100 chars |
| Username | Alphanumeric + underscore, 3-50 chars |
| Password | Policy compliant, 12-128 chars |
| Phone | E.164 format |
| SKU | Alphanumeric + dash, 3-50 chars |
| Quantity | Positive number, max 8 decimals |
| Price | Positive number, 2-4 decimals |
| Date | ISO 8601 format |
| ID | Positive integer |
| UUID | UUID v4 format |
| Text fields | Sanitize HTML, trim whitespace |
| File upload | MIME type, size, extension check |

### 5.2 SQL Injection Prevention
- [ ] Use TypeORM parameterized queries
- [ ] Never concatenate user input in queries
- [ ] Validate and sanitize all inputs
- [ ] Use database-level constraints

### 5.3 XSS Prevention
- [ ] Sanitize HTML in all text inputs
- [ ] Encode output in templates
- [ ] Use Content Security Policy
- [ ] React auto-escapes by default

---

## 6. SECURE HEADERS

### 6.1 HTTP Headers Configuration
```
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self'; connect-src 'self' https://api.exchangerate.host
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: geolocation=(), microphone=(), camera=()
```

### 6.2 CORS Configuration
```javascript
{
  origin: ['https://app.stockms.com'],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID'],
  credentials: true,
  maxAge: 86400
}
```

---

## 7. AUDIT LOGGING

### 7.1 Events to Log

| Category | Events |
|----------|--------|
| Authentication | Login success/failure, logout, password change, token refresh |
| User Management | Create, update, delete, role change |
| Inventory | Stock in/out, transfer, adjustment |
| Orders | Create, approve, cancel, complete |
| System | Settings change, permission change |
| Data Access | Report generation, data export |

### 7.2 Log Structure
```json
{
  "timestamp": "2024-01-15T10:30:00.000Z",
  "level": "INFO",
  "category": "AUDIT",
  "userId": 123,
  "username": "john.doe",
  "action": "STOCK_MOVEMENT",
  "entityType": "ITEM",
  "entityId": 456,
  "oldValues": { "quantity": 100 },
  "newValues": { "quantity": 150 },
  "ipAddress": "192.168.1.100",
  "userAgent": "Mozilla/5.0...",
  "sessionId": "abc123",
  "requestId": "req-uuid-here"
}
```

### 7.3 Log Retention
- [ ] Audit logs: 7 years (regulatory requirement)
- [ ] Application logs: 90 days
- [ ] Access logs: 1 year
- [ ] Archive to cold storage after retention period

---

## 8. MONITORING & ALERTING

### 8.1 Security Metrics to Monitor
- [ ] Failed login attempts per user/IP
- [ ] Unusual API request patterns
- [ ] Privilege escalation attempts
- [ ] After-hours access
- [ ] Bulk data export
- [ ] Failed authorization attempts
- [ ] Token refresh anomalies

### 8.2 Alert Thresholds
| Event | Threshold | Action |
|-------|-----------|--------|
| Failed logins | 5 in 5 min | Lock account, alert |
| API errors (401/403) | 50 in 1 min | Alert |
| Unusual IP | New IP for user | Notify user |
| Large export | >1000 records | Log, alert if frequent |
| Admin action | Any | Log with detail |

### 8.3 Monitoring Tools
- [ ] Prometheus: Metrics collection
- [ ] Grafana: Dashboards
- [ ] ELK Stack: Log aggregation
- [ ] PagerDuty/Slack: Alerting

---

## 9. DATA PROTECTION

### 9.1 Encryption at Rest
- [ ] Oracle TDE (Transparent Data Encryption)
- [ ] AES-256 for sensitive columns
- [ ] Backup encryption

### 9.2 Encryption in Transit
- [ ] TLS 1.3 only
- [ ] Strong cipher suites
- [ ] Certificate pinning (mobile apps)

### 9.3 Sensitive Data Handling
| Data Type | Storage | Masking |
|-----------|---------|---------|
| Password | Hashed (bcrypt) | Never shown |
| Credit card | Not stored | N/A |
| API keys | Encrypted | Show last 4 chars |
| Personal info | Encrypted column | Partial masking |

---

## 10. SESSION MANAGEMENT

### 10.1 Session Configuration
- [ ] Session timeout: 30 minutes idle
- [ ] Absolute timeout: 8 hours
- [ ] Concurrent sessions: Max 3 per user
- [ ] Session binding: IP + User-Agent

### 10.2 Session Invalidation
- [ ] On logout
- [ ] On password change
- [ ] On role change
- [ ] On suspicious activity
- [ ] Admin force logout

---

## 11. FILE UPLOAD SECURITY

### 11.1 Validation
- [ ] File type whitelist (JPEG, PNG, PDF, Excel)
- [ ] MIME type verification (magic bytes)
- [ ] File size limit: 10 MB
- [ ] Filename sanitization
- [ ] Virus scanning

### 11.2 Storage
- [ ] Store outside web root
- [ ] Generate random filenames
- [ ] Separate storage for each tenant
- [ ] Access through API only

---

## 12. SECURITY CHECKLIST

### Pre-Deployment
- [ ] Security code review
- [ ] Dependency vulnerability scan (npm audit)
- [ ] OWASP ZAP scan
- [ ] Penetration testing
- [ ] Configuration review

### Ongoing
- [ ] Weekly dependency updates
- [ ] Monthly security review
- [ ] Quarterly penetration test
- [ ] Annual security audit
- [ ] Incident response drill
