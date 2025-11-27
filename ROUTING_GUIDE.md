# Next.js App Router - Routing Patterns Guide

## Overview

This document explains the routing structure for the Shop Khulun application using Next.js App Router with route groups and subdomain-based tenant isolation.

---

## 📁 Directory Structure

```
app/
├── (app)/              # Admin/Dashboard Application
├── (auth)/             # Authentication Pages
├── (storefront)/       # Main Storefront (not subdomain-based)
├── [subdomain]/        # Dynamic Subdomain Storefronts
├── api/                # API Routes
├── layout.tsx          # Root Layout
└── providers.tsx       # Context Providers
```

---

## 🏗️ Route Groups (Parentheses Notation)

**Route groups** (folders in parentheses) are **NOT part of the URL path**. They serve as organizational units.

### Example:
- `(app)/dashboard/page.tsx` → **URL: `/dashboard`** (not `/(app)/dashboard`)
- `(auth)/login/page.tsx` → **URL: `/login`**
- `(storefront)/products/page.tsx` → **URL: `/products`**

### Why Use Route Groups?
1. **Organize code** without affecting URLs
2. **Different layouts** for different sections
3. **Logical separation** of concerns

---

## 🛣️ Routing Patterns Explained

### 1. Main Application Routes `(app)/`

**Purpose:** Admin dashboard, inventory management, analytics, orders

**URL Path Examples:**
- `/dashboard` → Main dashboard
- `/orders` → Orders management
- `/inventory` → Inventory management
- `/customers` → Customer management
- `/pos` → Point of sale
- `/analytics` → Analytics dashboard
- `/settings` → Settings page
- `/admin-products` → Product administration
- `/onboarding` → Onboarding flow
- `/session` → Session management

**Access Control:**
- Requires authentication
- Redirects to `/login` if not authenticated
- Enforces tenant context via middleware

**How to Access in Browser:**
```bash
# After authentication, redirects automatically
https://localhost:3000/

# Or directly
https://localhost:3000/dashboard
https://localhost:3000/orders
https://localhost:3000/inventory
```

---

### 2. Authentication Routes `(auth)/`

**Purpose:** Login, registration, and auth-related pages

**URL Path Examples:**
- `/login` → User login page
- `/register` → User registration page

**How to Access in Browser:**
```bash
https://localhost:3000/login
https://localhost:3000/register
```

**Behavior:**
- Unauthenticated users are redirected here from protected routes
- After successful login, redirects to `/dashboard`

---

### 3. Main Storefront `(storefront)/`

**Purpose:** Public storefront accessible on the root domain

**URL Path Examples:**
- `/` → Homepage
- `/products` → Product listing
- `/search` → Search results page
- `/cart` → Shopping cart
- `/checkout` → Checkout flow
- `/account` → Customer account

**How to Access in Browser:**
```bash
# Homepage
https://localhost:3000/

# Product pages
https://localhost:3000/products
https://localhost:3000/search

# Shopping
https://localhost:3000/cart
https://localhost:3000/checkout
https://localhost:3000/account
```

---

### 4. Subdomain-Based Storefront `[subdomain]/`

**Purpose:** Multi-tenant storefronts with custom subdomains

**URL Structure:**
```
[tenant-subdomain].[domain].com
```

**Examples:**
- `myshop.zatiq.com` → Tenant storefront
- `store1.zatiq.com` → Another tenant
- `johns-store.zatiq.com` → Third tenant
- `acme.localhost:3000` → Local development

**How it Works:**

1. **Middleware Intercept:** `middleware.ts` runs before each request
2. **Subdomain Extraction:** Extracts subdomain from `host` header
3. **Tenant Lookup:** Queries database for tenant with matching subdomain
4. **URL Rewrite:** Rewrites to `/store/[tenant-id][pathname]`
5. **Context Setting:** Sets tenant headers for server components

**Database Schema Example:**
```sql
tenants:
- id: uuid-123
  subdomain: "myshop"
  domain: "zatiq.com"
  plan: "premium"
  currency: "USD"
```

**Middleware Flow:**
```typescript
// Request: myshop.zatiq.com/products
↓
 middleware.ts detects subdomain: "myshop"
↓
 Query: SELECT * FROM tenants WHERE subdomain = "myshop"
↓
 URL Rewrite: /store/uuid-123/products
↓
 Set Headers:
 - x-tenant-id: uuid-123
 - x-tenant-subdomain: myshop
 - x-tenant-plan: premium
```

**How to Access in Browser:**

#### Development (localhost):
```bash
# Requires editing /etc/hosts or using lvh.me
https://myshop.lvh.me:3000/products
https://store1.lvh.me:3000/
https://johns-store.lvh.me:3000/cart

# Or use localhost with subdomain as path prefix
http://localhost:3000/myshop/products
```

#### Production:
```bash
# Wildcard DNS setup required: *.zatiq.com
https://myshop.zatiq.com/products
https://store1.zatiq.com/
https://johns-store.zatiq.com/cart
```

---

## 🔍 How to Search in Browser

### For Main Routes (App/Storefront):

**Pattern:**
```
https://[domain]/[path]
```

**Examples:**
```bash
# Dashboard
https://localhost:3000/dashboard
https://localhost:3000/orders

# Storefront
https://localhost:3000/products
https://localhost:3000/search?q=laptop

# Auth
https://localhost:3000/login
```

---

### For Subdomain Routes:

#### Option 1: Wildcard DNS (Production)
1. **Setup DNS:** Add wildcard CNAME record `*.zatiq.com` → `zatiq.com`
2. **Access directly:**
   ```bash
   https://myshop.zatiq.com/
   https://myshop.zatiq.com/products
   ```

#### Option 2: lvh.me (Development)
`lvh.me` is a domain that resolves to `127.0.0.1` with wildcard subdomains

```bash
# Add to /etc/hosts (optional)
127.0.0.1 lvh.me

# Access
https://myshop.lvh.me:3000/
https://store1.lvh.me:3000/products
```

#### Option 3: nip.io (Development)
Similar to lvh.me with IP-based subdomains

```bash
# Access
https://myshop.127.0.0.1.nip.io:3000/
https://store1.127.0.0.1.nip.io:3000/products
```

#### Option 4: Hosts File (Development)
Edit `/etc/hosts` (or `C:\Windows\System32\drivers\etc\hosts`):

```bash
# Add entries
127.0.0.1 myshop.localhost
127.0.0.1 store1.localhost

# Access (Note: port 80 required, or use different setup)
http://myshop.localhost:3000/
```

---

## 🔐 Authentication Flow

### 1. Unauthenticated User
```
User visits: https://localhost:3000/
↓
Middleware checks: No auth token
↓
Redirect to: https://localhost:3000/login
```

### 2. Authenticated User
```
User visits: https://localhost:3000/
↓
Middleware checks: Valid auth token
↓
Get user metadata: tenant_id, role
↓
Redirect to: https://localhost:3000/dashboard
```

### 3. Subdomain Access
```
User visits: https://myshop.zatiq.com/products
↓
Middleware:
  - Extract subdomain: "myshop"
  - Verify auth token
  - Lookup tenant in database
  - Set tenant headers
  - Rewrite to: /store/[tenant-id]/products
```

---

## 📝 Important Notes

### Route Groups vs URL Paths

| Folder Structure | URL Path | Notes |
|-----------------|----------|-------|
| `(app)/dashboard/page.tsx` | `/dashboard` | Route group not in URL |
| `(storefront)/products/page.tsx` | `/products` | Route group not in URL |
| `[subdomain]/page.tsx` | `/[subdomain]` | Dynamic route, not rewritten |

### Middleware Configuration

**Runs on all paths EXCEPT:**
- `/api/*` - API routes
- `/_next/static/*` - Static assets
- `/_next/image/*` - Image optimization
- `/favicon.ico` - Favicon
- Files with extensions (`.js`, `.css`, etc.)

**Matcher:**
```typescript
export const config = {
  matcher: '/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)'
}
```

### Tenant Context Headers

Set by middleware for server components:

```typescript
// For app routes (dashboard)
x-tenant-id: uuid-123
x-user-id: uuid-456
x-user-role: admin|cashier

// For subdomain routes
x-tenant-id: uuid-123
x-tenant-subdomain: myshop
x-tenant-plan: premium
x-tenant-currency: USD
x-tenant-language: en
```

---

## 🚀 Quick Reference

### Development URLs

```bash
# Main App
http://localhost:3000/dashboard
http://localhost:3000/orders
http://localhost:3000/inventory

# Storefront
http://localhost:3000/
http://localhost:3000/products
http://localhost:3000/cart
http://localhost:3000/search

# Auth
http://localhost:3000/login
http://localhost:3000/register

# Subdomain (using lvh.me)
https://myshop.lvh.me:3000/
https://store1.lvh.me:3000/products
```

### Production URLs

```bash
# Main App
https://app.yourdomain.com/dashboard
https://yourdomain.com/orders

# Storefront
https://yourdomain.com/
https://yourdomain.com/products

# Tenant Storefronts
https://myshop.yourdomain.com/
https://store1.yourdomain.com/products
```

---

## 🐛 Troubleshooting

### Issue: Middleware not triggering
**Solution:** Check that URL doesn't match matcher exclusions (no `/api/`, `/_next/`, etc.)

### Issue: Subdomain not working
**Solutions:**
1. Verify DNS wildcard is configured
2. Check `middleware.ts` domain whitelist (line 91-92)
3. Ensure tenant exists in database with matching subdomain

### Issue: Route group appearing in URL
**Explanation:** This should never happen. Route groups are ONLY for organization and never appear in URLs. If you see `(app)` in URL, there's a configuration error.

### Issue: 404 on subdomain
**Solutions:**
1. Check tenant exists in database
2. Verify subdomain matches exactly (case-sensitive)
3. Check tenant is not suspended
4. Verify trial hasn't expired

---

## 📚 Additional Resources

- [Next.js App Router Documentation](https://nextjs.org/docs/app)
- [Route Groups](https://nextjs.org/docs/app/building-your-application/routing/route-groups)
- [Middleware](https://nextjs.org/docs/app/building-your-application/routing/middleware)
- [Subdomain Routing Best Practices](https://nextjs.org/docs/app/building-your-application/routing/middleware)

---

**Last Updated:** 2025-11-26
**Next.js Version:** 16.0.4
