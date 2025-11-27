# Comprehensive API Testing Plan

## Objective
Test all API endpoints to verify:
- ✅ Successful responses with valid data
- ✅ Proper error handling
- ✅ Supabase integration
- ✅ PowerSync integration (if applicable)
- ✅ Authentication and authorization
- ✅ Data consistency

## Testing Methodology

### 1. Browser-Based Testing
- Use browser subagent to navigate through UI
- Monitor network tab for API calls
- Verify UI updates correctly after API responses

### 2. Direct API Testing
- Use curl commands to test endpoints directly
- Verify response codes and data structure
- Test edge cases and error scenarios

### 3. Integration Testing
- Verify Supabase connection and data persistence
- Check PowerSync real-time sync functionality
- Validate multi-tenancy isolation

## API Endpoints to Test

### Products API (`/api/[tenant]/products`)
- [ ] GET - List products with pagination
- [ ] POST - Create new product
- [ ] GET - Get single product by ID
- [ ] PUT - Update product
- [ ] DELETE - Delete product

### Customers API (`/api/[tenant]/customers`)
- [ ] GET - List customers
- [ ] POST - Create new customer
- [ ] GET - Get single customer
- [ ] PUT - Update customer
- [ ] DELETE - Delete customer

### Orders API (`/api/[tenant]/orders`)
- [ ] GET - List orders
- [ ] POST - Create new order
- [ ] GET - Get single order
- [ ] PUT - Update order status
- [ ] DELETE - Cancel order

### Analytics API (`/api/[tenant]/analytics`)
- [ ] GET - Dashboard overview stats
- [ ] GET - Inventory analytics
- [ ] GET - Sales analytics

### Notifications API (`/api/[tenant]/notifications`)
- [ ] GET - List notifications
- [ ] PUT - Mark as read
- [ ] DELETE - Clear notifications

### Categories API (`/api/[tenant]/categories`)
- [ ] GET - List categories
- [ ] POST - Create category
- [ ] PUT - Update category
- [ ] DELETE - Delete category

### Inngest API (`/api/inngest`)
- [ ] POST - Inngest webhook events

### PowerSync Integration
- [ ] Verify PowerSync schema sync
- [ ] Test offline mode data persistence
- [ ] Validate sync queue functionality

## Test Execution Plan

### Phase 1: Discovery
1. Find all API route files
2. Document expected request/response formats
3. Identify dependencies between endpoints

### Phase 2: Browser Testing
1. Navigate to each major UI section
2. Open browser DevTools Network tab
3. Perform CRUD operations
4. Capture and analyze network requests

### Phase 3: Direct API Testing
1. Test each endpoint with curl
2. Test with valid tenant ID
3. Test with invalid data
4. Verify error responses

### Phase 4: Integration Testing
1. Verify Supabase data persistence
2. Test PowerSync real-time updates
3. Validate tenant isolation

### Phase 5: Documentation
1. Create API status report
2. Document working endpoints
3. List issues and bugs found
4. Provide recommendations

## Success Criteria
- All critical endpoints return 200/201 for valid requests
- Error handling returns appropriate 4xx/5xx codes
- Data persists correctly in Supabase
- PowerSync syncs data in real-time
- No tenant data leakage

## Next Steps
Proceeding to discovery phase...
