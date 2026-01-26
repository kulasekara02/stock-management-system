# Stock Management System - Frontend Setup Steps

## UI Library Choice: Material UI (MUI)

**Why MUI over Ant Design:**
1. Better TypeScript support
2. More flexible theming system
3. Smaller bundle size with tree-shaking
4. Better accessibility (WCAG compliance)
5. More active community
6. Cleaner, more modern design
7. Better documentation

---

## Setup Steps

### 1. Create Vite Project
- Use Vite with React and TypeScript template
- Select pnpm as package manager
- Configure strict TypeScript

### 2. Install Material UI
- @mui/material core library
- @mui/icons-material for icons
- @emotion/react and @emotion/styled for styling

### 3. Install Data Fetching Dependencies
- @tanstack/react-query for server state
- axios for HTTP requests
- Configure query client with defaults

### 4. Install State Management
- zustand for client state
- Create auth store for user/token
- Create UI store for sidebar/theme

### 5. Install Routing
- react-router-dom v6
- Create route configuration
- Set up protected route wrapper

### 6. Install Form Library
- react-hook-form for forms
- @hookform/resolvers for validation
- zod for schema validation

### 7. Install Table Library
- @tanstack/react-table for data tables
- Configure with MUI components
- Add sorting, filtering, pagination

### 8. Install Chart Library
- recharts for dashboard charts
- Configure responsive containers
- Create reusable chart components

### 9. Install Utility Libraries
- dayjs for date handling
- numeral for number formatting
- lodash-es for utilities

### 10. Install Notification Library
- notistack for toast notifications
- Configure with MUI theme
- Create notification hook

### 11. Configure Theme
- Create custom MUI theme
- Define color palette (primary, secondary)
- Configure typography scale
- Set up dark mode support

### 12. Create API Client
- Create Axios instance with base URL
- Add request interceptor for auth token
- Add response interceptor for token refresh
- Add error handling interceptor

### 13. Create Auth Context
- Create authentication context
- Implement login/logout functions
- Handle token storage (memory)
- Set up auto-refresh logic

### 14. Create Layout Components
- MainLayout with sidebar and header
- AuthLayout for login pages
- Responsive sidebar with navigation
- Header with user menu

### 15. Create Auth Pages
- Login page with form
- Forgot password page
- Reset password page
- Protected route redirect

### 16. Create Dashboard Page
- Summary KPI cards
- Stock value chart
- Low stock alerts widget
- Recent activities widget

### 17. Create Table Components
- Reusable data table component
- Search and filter bar
- Pagination controls
- Column visibility toggle

### 18. Create Form Components
- Reusable form field wrappers
- Select with async options
- Date picker wrapper
- File upload component

### 19. Create Feature Pages
- Item list and detail pages
- Warehouse management pages
- Supplier/customer pages
- Order management pages
- Inventory movement pages
- Report pages

### 20. Configure Environment
- Create .env.example
- VITE_API_URL for backend
- VITE_APP_NAME for branding

### 21. Set Up ESLint
- Install eslint-plugin-react
- Configure with TypeScript
- Add import sorting rules

### 22. Configure Build
- Set up path aliases
- Configure chunk splitting
- Set up gzip compression

### 23. Verify Setup
- Run development server
- Test login flow
- Navigate through pages
- Check responsive design
