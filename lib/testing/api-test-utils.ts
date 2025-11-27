// =====================================================
// API TESTING UTILITIES
// Utilities for testing API endpoints
// =====================================================

import { createClient } from '@supabase/supabase-js';

interface TestConfig {
  supabaseUrl: string;
  supabaseServiceKey: string;
  tenantId: string;
  userEmail: string;
  userPassword: string;
}

interface APIResponse {
  status: number;
  data: any;
  error?: any;
}

export class APITestSuite {
  private config: TestConfig;
  private authToken: string | null = null;
  private userId: string | null = null;

  constructor(config: TestConfig) {
    this.config = config;
  }

  // =====================================================
  // SETUP AND AUTHENTICATION
  // =====================================================

  async setup(): Promise<void> {
    console.log('🔧 Setting up test environment...');

    // Create or get test user
    await this.authenticate();

    console.log('✅ Setup complete');
  }

  async authenticate(): Promise<void> {
    console.log('🔐 Authenticating test user...');

    const supabase = createClient(
      this.config.supabaseUrl,
      this.config.supabaseServiceKey,
      {
        auth: {
          persistSession: false
        }
      }
    );

    // Try to sign in
    const { data, error } = await supabase.auth.signInWithPassword({
      email: this.config.userEmail,
      password: this.config.userPassword,
    });

    if (error) {
      console.log('⚠️  User not found, creating test user...');

      // Create user
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email: this.config.userEmail,
        password: this.config.userPassword,
        options: {
          data: {
            tenant_id: this.config.tenantId,
            role: 'admin',
          }
        }
      });

      if (signUpError) throw new Error(`Failed to create user: ${signUpError.message}`);

      this.authToken = signUpData.session?.access_token || null;
      this.userId = signUpData.user?.id || null;
    } else {
      this.authToken = data.session?.access_token || null;
      this.userId = data.user?.id || null;
    }

    if (!this.authToken) {
      throw new Error('Failed to authenticate');
    }

    console.log('✅ Authentication complete');
  }

  // =====================================================
  // HTTP REQUEST HELPERS
  // =====================================================

  private async makeRequest(
    method: string,
    endpoint: string,
    data?: any
  ): Promise<APIResponse> {
    const url = `/api/${this.config.tenantId}${endpoint}`;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (this.authToken) {
      headers['Authorization'] = `Bearer ${this.authToken}`;
    }

    const config: RequestInit = {
      method,
      headers,
    };

    if (data && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
      config.body = JSON.stringify(data);
    }

    const response = await fetch(url, config);
    const responseData = await response.json().catch(() => ({}));

    return {
      status: response.status,
      data: responseData,
      error: responseData.error,
    };
  }

  async get(endpoint: string): Promise<APIResponse> {
    return this.makeRequest('GET', endpoint);
  }

  async post(endpoint: string, data: any): Promise<APIResponse> {
    return this.makeRequest('POST', endpoint, data);
  }

  async put(endpoint: string, data: any): Promise<APIResponse> {
    return this.makeRequest('PUT', endpoint, data);
  }

  async patch(endpoint: string, data: any): Promise<APIResponse> {
    return this.makeRequest('PATCH', endpoint, data);
  }

  async delete(endpoint: string): Promise<APIResponse> {
    return this.makeRequest('DELETE', endpoint);
  }

  // =====================================================
  // ASSERTIONS
  // =====================================================

  expectStatus(response: APIResponse, expectedStatus: number): void {
    if (response.status !== expectedStatus) {
      throw new Error(
        `Expected status ${expectedStatus}, got ${response.status}\n` +
        `Response: ${JSON.stringify(response.data, null, 2)}`
      );
    }
  }

  expectSuccess(response: APIResponse): void {
    if (response.status >= 400) {
      throw new Error(
        `Request failed with status ${response.status}\n` +
        `Error: ${JSON.stringify(response.error, null, 2)}`
      );
    }
  }

  expectError(response: APIResponse, expectedErrorCode?: string): void {
    if (response.status < 400) {
      throw new Error(
        `Expected error, but got status ${response.status}\n` +
        `Response: ${JSON.stringify(response.data, null, 2)}`
      );
    }

    if (expectedErrorCode && response.error?.code !== expectedErrorCode) {
      throw new Error(
        `Expected error code ${expectedErrorCode}, got ${response.error?.code}\n` +
        `Error: ${JSON.stringify(response.error, null, 2)}`
      );
    }
  }

  expectData(response: APIResponse, expectedData: any): void {
    if (JSON.stringify(response.data) !== JSON.stringify(expectedData)) {
      throw new Error(
        `Data mismatch\n` +
        `Expected: ${JSON.stringify(expectedData, null, 2)}\n` +
        `Got: ${JSON.stringify(response.data, null, 2)}`
      );
    }
  }

  expectProperties(response: APIResponse, properties: string[]): void {
    const data = response.data;

    for (const prop of properties) {
      if (!(prop in data)) {
        throw new Error(`Expected property '${prop}' not found in response`);
      }
    }
  }
}

// =====================================================
// TEST SUITES
// =====================================================

export async function runCustomerTests(testSuite: APITestSuite): Promise<void> {
  console.log('\n📋 Running Customer API Tests...\n');

  // Test: Create customer
  console.log('Test: Create customer');
  const createResponse = await testSuite.post('/customers', {
    name: 'Test Customer',
    phone: '+1234567890',
    email: 'test@example.com',
  });
  testSuite.expectSuccess(createResponse);
  testSuite.expectProperties(createResponse, ['id', 'name', 'phone']);
  const customerId = createResponse.data.id;
  console.log('✅ Create customer passed\n');

  // Test: Get customers
  console.log('Test: Get customers');
  const getResponse = await testSuite.get('/customers?page=1&limit=10');
  testSuite.expectSuccess(getResponse);
  testSuite.expectProperties(getResponse, ['customers', 'total', 'page', 'limit']);
  console.log('✅ Get customers passed\n');

  // Test: Get customer by ID
  console.log('Test: Get customer by ID');
  const getByIdResponse = await testSuite.get(`/customers/${customerId}`);
  testSuite.expectSuccess(getByIdResponse);
  testSuite.expectData(getByIdResponse, createResponse.data);
  console.log('✅ Get customer by ID passed\n');

  // Test: Update customer
  console.log('Test: Update customer');
  const updateResponse = await testSuite.patch(`/customers/${customerId}`, {
    email: 'updated@example.com',
  });
  testSuite.expectSuccess(updateResponse);
  testSuite.expectData(updateResponse.data.email, 'updated@example.com');
  console.log('✅ Update customer passed\n');

  // Test: Delete customer
  console.log('Test: Delete customer');
  const deleteResponse = await testSuite.delete(`/customers/${customerId}`);
  testSuite.expectSuccess(deleteResponse);
  console.log('✅ Delete customer passed\n');

  // Test: Validation error
  console.log('Test: Validation error');
  const validationResponse = await testSuite.post('/customers', {
    // Missing required fields
  });
  testSuite.expectError(validationResponse, 'VALIDATION_ERROR');
  console.log('✅ Validation error passed\n');

  console.log('🎉 All customer tests passed!\n');
}

export async function runProductTests(testSuite: APITestSuite): Promise<void> {
  console.log('\n📦 Running Product API Tests...\n');

  // Test: Create product
  console.log('Test: Create product');
  const createResponse = await testSuite.post('/products', {
    name_en: 'Test Product',
    name_bn: 'পরীক্ষার পণ্য',
    price: 100.00,
    stock_quantity: 50,
  });
  testSuite.expectSuccess(createResponse);
  testSuite.expectProperties(createResponse, ['id', 'name_en', 'price']);
  const productId = createResponse.data.id;
  console.log('✅ Create product passed\n');

  // Test: Get products
  console.log('Test: Get products');
  const getResponse = await testSuite.get('/products?page=1&limit=10');
  testSuite.expectSuccess(getResponse);
  testSuite.expectProperties(getResponse, ['products', 'total']);
  console.log('✅ Get products passed\n');

  // Test: Update product
  console.log('Test: Update product');
  const updateResponse = await testSuite.patch(`/products/${productId}`, {
    price: 150.00,
  });
  testSuite.expectSuccess(updateResponse);
  testSuite.expectData(updateResponse.data.price, 150.00);
  console.log('✅ Update product passed\n');

  // Test: Delete product
  console.log('Test: Delete product');
  const deleteResponse = await testSuite.delete(`/products/${productId}`);
  testSuite.expectSuccess(deleteResponse);
  console.log('✅ Delete product passed\n');

  console.log('🎉 All product tests passed!\n');
}

export async function runOrderTests(testSuite: APITestSuite): Promise<void> {
  console.log('\n🛒 Running Order API Tests...\n');

  // Note: This test requires existing products and customers
  console.log('Test: Create order');
  const createResponse = await testSuite.post('/orders', {
    items: [],
    payment_method: 'cash',
    subtotal: 0,
    total: 0,
  });
  testSuite.expectSuccess(createResponse);
  testSuite.expectProperties(createResponse, ['id', 'order_number']);
  console.log('✅ Create order passed\n');

  console.log('🎉 All order tests passed!\n');
}

export async function runErrorHandlingTests(testSuite: APITestSuite): Promise<void> {
  console.log('\n⚠️  Running Error Handling Tests...\n');

  // Test: 401 Unauthorized
  console.log('Test: 401 Unauthorized (no auth token)');
  const originalToken = testSuite['authToken'];
  testSuite['authToken'] = null;
  const unauthorizedResponse = await testSuite.get('/customers');
  testSuite.expectError(unauthorizedResponse, 'UNAUTHORIZED');
  testSuite['authToken'] = originalToken;
  console.log('✅ 401 Unauthorized test passed\n');

  // Test: 404 Not Found
  console.log('Test: 404 Not Found');
  const notFoundResponse = await testSuite.get('/customers/non-existent-id');
  testSuite.expectError(notFoundResponse, 'NOT_FOUND');
  console.log('✅ 404 Not Found test passed\n');

  console.log('🎉 All error handling tests passed!\n');
}

export async function runHealthCheckTests(testSuite: APITestSuite): Promise<void> {
  console.log('\n❤️  Running Health Check Tests...\n');

  // Test: Health endpoint
  console.log('Test: Health check endpoint');
  const healthResponse = await testSuite.get('/health');
  testSuite.expectSuccess(healthResponse);
  testSuite.expectProperties(healthResponse, ['status', 'checks', 'metrics']);
  console.log('✅ Health check passed\n');

  console.log('🎉 All health check tests passed!\n');
}

// =====================================================
// MAIN TEST RUNNER
// =====================================================

export async function runAllTests(config: TestConfig): Promise<void> {
  console.log('🚀 Starting API Test Suite\n');
  console.log('=' .repeat(50));

  const testSuite = new APITestSuite(config);

  try {
    await testSuite.setup();

    await runHealthCheckTests(testSuite);
    await runCustomerTests(testSuite);
    await runProductTests(testSuite);
    await runOrderTests(testSuite);
    await runErrorHandlingTests(testSuite);

    console.log('=' .repeat(50));
    console.log('✅ All tests passed!\n');
  } catch (error: any) {
    console.error('❌ Test failed:', error.message);
    console.error(error.stack);
    throw error;
  }
}

// =====================================================
// USAGE EXAMPLE
// =====================================================

/*
import { runAllTests } from '@/lib/testing/api-test-utils';

async function runTests() {
  await runAllTests({
    supabaseUrl: process.env.SUPABASE_URL!,
    supabaseServiceKey: process.env.SUPABASE_SERVICE_ROLE_KEY!,
    tenantId: 'your-tenant-id',
    userEmail: 'test@example.com',
    userPassword: 'testpassword123',
  });
}

// Run tests
runTests().catch((error) => {
  console.error('Tests failed:', error);
  process.exit(1);
});
*/
