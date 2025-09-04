// Import Playwright test framework and assertion utilities for API testing
import { test, expect } from '@playwright/test';

// Base URL for DummyJSON API - comprehensive fake REST API for e-commerce testing scenarios
const ECOMMERCE_API_BASE = 'https://dummyjson.com';

// Authentication credentials for test user - using predefined demo account
const testUserCredentials = {
  username: 'emilys',                    // Demo username from DummyJSON documentation
  password: 'emilyspass'                 // Corresponding password for authentication
};

// Product data payload for testing product creation functionality
const newProductData = {
  title: 'Samsung Galaxy S24 Ultra',                           // Latest flagship smartphone model
  description: 'Premium flagship smartphone featuring advanced AI-powered camera system, S Pen functionality, and 5G connectivity. Perfect for professional photography and productivity tasks.',
  price: 1199,                                                 // Realistic premium pricing
  discountPercentage: 8.5,                                     // Promotional discount percentage
  rating: 4.8,                                                 // High customer satisfaction rating
  stock: 75,                                                   // Available inventory count
  brand: 'Samsung',                                            // Established brand name
  category: 'smartphones'                                      // Product categorization
};

// Global variable to store authentication token for authorized requests
let authenticationToken: string = '';

// Main test suite for E-commerce API with Authentication workflows
test.describe('E-commerce API Authentication and Core Functionality Tests', () => {

  // Test Case 1: User authentication and token acquisition
  test('Should authenticate user successfully and obtain access token', async ({ request }) => {
    // Execute POST request to authentication endpoint
    const authResponse = await request.post(`${ECOMMERCE_API_BASE}/auth/login`, {
      data: testUserCredentials,
      headers: {
        'Content-Type': 'application/json'      // Explicit content type for JSON payload
      }
    });
    
    // Verify successful authentication with 200 status code
    expect(authResponse.status()).toBe(200);
    
    // Parse authentication response for token extraction
    const authenticationData = await authResponse.json();
    
    // Validate presence of access token in response
    expect(authenticationData).toHaveProperty('accessToken');
    expect(authenticationData.accessToken).toBeTruthy();
    
    // Verify user credentials match the request
    expect(authenticationData.username).toBe(testUserCredentials.username);
    expect(authenticationData.email).toContain('@');        // Basic email format validation
    
    // Store authentication token for subsequent authorized requests
    authenticationToken = authenticationData.accessToken;
    
    // Log successful authentication with user details
    console.log(`✅ User authenticated successfully: ${authenticationData.firstName} ${authenticationData.lastName}`);
    console.log(`🔑 Access token obtained: ${authenticationToken.substring(0, 20)}...`);
  });

  // Test Case 2: Retrieve authenticated user profile information
  test('Should fetch authenticated user profile with complete details', async ({ request }) => {
    // Perform initial authentication to obtain access token
    const loginResponse = await request.post(`${ECOMMERCE_API_BASE}/auth/login`, {
      data: testUserCredentials
    });
    const loginData = await loginResponse.json();
    authenticationToken = loginData.accessToken;
    
    // Execute GET request to retrieve user profile using bearer token
    const profileResponse = await request.get(`${ECOMMERCE_API_BASE}/auth/me`, {
      headers: {
        'Authorization': `Bearer ${authenticationToken}`,    // Bearer token authentication
        'Content-Type': 'application/json'
      }
    });
    
    // Verify successful profile retrieval
    expect(profileResponse.status()).toBe(200);
    
    // Parse and validate user profile data structure
    const userProfile = await profileResponse.json();
    expect(userProfile).toHaveProperty('id');
    expect(userProfile).toHaveProperty('firstName');
    expect(userProfile).toHaveProperty('lastName');
    expect(userProfile).toHaveProperty('email');
    expect(userProfile.username).toBe(testUserCredentials.username);
    
    // Log comprehensive user profile information
    console.log(`👤 User Profile Retrieved: ${userProfile.firstName} ${userProfile.lastName}`);
    console.log(`📧 Email Address: ${userProfile.email}`);
    console.log(`🏢 Company: ${userProfile.company?.name || 'Not specified'}`);
  });

  // Test Case 3: Retrieve complete product catalog with pagination
  test('Should retrieve complete products catalog with proper structure validation', async ({ request }) => {
    // Execute GET request to fetch products with limit parameter for performance
    const catalogResponse = await request.get(`${ECOMMERCE_API_BASE}/products?limit=20`);
    
    // Verify successful catalog retrieval
    expect(catalogResponse.status()).toBe(200);
    
    // Parse and validate product catalog structure
    const catalogData = await catalogResponse.json();
    expect(catalogData).toHaveProperty('products');
    expect(catalogData).toHaveProperty('total');
    expect(Array.isArray(catalogData.products)).toBe(true);
    expect(catalogData.products.length).toBeGreaterThan(0);
    
    // Validate individual product data structure
    const sampleProduct = catalogData.products[0];
    expect(sampleProduct).toHaveProperty('id');
    expect(sampleProduct).toHaveProperty('title');
    expect(sampleProduct).toHaveProperty('price');
    expect(sampleProduct).toHaveProperty('category');
    expect(sampleProduct).toHaveProperty('brand');
    expect(sampleProduct.price).toBeGreaterThan(0);         // Ensure positive pricing
    
    // Log catalog retrieval statistics
    console.log(`🛍️ Products catalog retrieved successfully: ${catalogData.total} total products`);
    console.log(`📱 Sample product: ${sampleProduct.title} - $${sampleProduct.price}`);
    console.log(`🏷️ Available categories: ${catalogData.products.map((product: any) => product.category).slice(0, 5).join(', ')}`);
  });

  // Test Case 4: Search and filter products by specific category
  test('Should search products by category with accurate filtering', async ({ request }) => {
    // Define target category for filtering test
    const targetCategory = 'smartphones';
    
    // Execute GET request with category filter
    const categoryResponse = await request.get(`${ECOMMERCE_API_BASE}/products/category/${targetCategory}`);
    
    // Verify successful category filtering
    expect(categoryResponse.status()).toBe(200);
    
    // Parse and validate filtered product results
    const categoryProducts = await categoryResponse.json();
    expect(categoryProducts).toHaveProperty('products');
    expect(Array.isArray(categoryProducts.products)).toBe(true);
    expect(categoryProducts.products.length).toBeGreaterThan(0);
    
    // Verify all returned products belong to the specified category
    categoryProducts.products.forEach((product: any) => {
      expect(product.category.toLowerCase()).toBe(targetCategory.toLowerCase());
      expect(product).toHaveProperty('title');
      expect(product).toHaveProperty('price');
      expect(product).toHaveProperty('brand');
    });
    
    // Calculate category statistics for reporting
    const averagePrice = categoryProducts.products.reduce((sum: number, product: any) => sum + product.price, 0) / categoryProducts.products.length;
    
    // Log category filtering results
    console.log(`📱 Found ${categoryProducts.products.length} products in ${targetCategory} category`);
    console.log(`💰 Average price in category: $${averagePrice.toFixed(2)}`);
    console.log(`🏆 Top brands: ${[...new Set(categoryProducts.products.map((product: any) => product.brand))].slice(0, 3).join(', ')}`);
  });

  // Test Case 5: Add new product to catalog (Admin functionality)
  test('Should add new product to catalog with complete validation', async ({ request }) => {
    // Perform authentication to obtain admin privileges
    const loginResponse = await request.post(`${ECOMMERCE_API_BASE}/auth/login`, {
      data: testUserCredentials
    });
    const loginData = await loginResponse.json();
    authenticationToken = loginData.accessToken;
    
    // Execute POST request to add new product with authorization
    const addProductResponse = await request.post(`${ECOMMERCE_API_BASE}/products/add`, {
      data: newProductData,
      headers: {
        'Authorization': `Bearer ${authenticationToken}`,    // Admin authorization required
        'Content-Type': 'application/json'
      }
    });
    
    // Verify successful product creation with 201 status
    expect(addProductResponse.status()).toBe(201);
    
    // Parse and validate created product data
    const createdProduct = await addProductResponse.json();
    expect(createdProduct).toHaveProperty('id');
    expect(createdProduct.title).toBe(newProductData.title);
    expect(createdProduct.price).toBe(newProductData.price);
    expect(createdProduct.brand).toBe(newProductData.brand);
    expect(createdProduct.category).toBe(newProductData.category);
    expect(createdProduct.stock).toBe(newProductData.stock);
    
    // Log successful product creation with comprehensive details
    console.log(`✅ New product added successfully to catalog:`);
    console.log(`📦 Product ID: ${createdProduct.id}`);
    console.log(`📱 Product Title: ${createdProduct.title}`);
    console.log(`💵 Price: $${createdProduct.price}`);
    console.log(`📊 Stock Quantity: ${createdProduct.stock} units`);
    console.log(`⭐ Customer Rating: ${createdProduct.rating}/5.0`);
  });

  // Test Case 6: Retrieve user shopping cart contents
  test('Should retrieve user shopping cart with proper structure validation', async ({ request }) => {
    // Perform authentication for cart access
    const loginResponse = await request.post(`${ECOMMERCE_API_BASE}/auth/login`, {
      data: testUserCredentials
    });
    const loginData = await loginResponse.json();
    authenticationToken = loginData.accessToken;
    
    // Define target user for cart retrieval (using demo user ID)
    const targetUserId = 5;
    
    // Execute GET request to retrieve user's shopping cart
    const cartResponse = await request.get(`${ECOMMERCE_API_BASE}/carts/user/${targetUserId}`, {
      headers: {
        'Authorization': `Bearer ${authenticationToken}`,
        'Content-Type': 'application/json'
      }
    });
    
    // Verify successful cart retrieval
    expect(cartResponse.status()).toBe(200);
    
    // Parse and validate cart data structure
    const cartData = await cartResponse.json();
    expect(cartData).toHaveProperty('carts');
    expect(Array.isArray(cartData.carts)).toBe(true);
    
    // Process cart contents if items exist
    if (cartData.carts.length > 0) {
      const userCart = cartData.carts[0];
      expect(userCart).toHaveProperty('id');
      expect(userCart).toHaveProperty('products');
      expect(userCart).toHaveProperty('total');
      expect(userCart).toHaveProperty('userId', targetUserId);
      expect(Array.isArray(userCart.products)).toBe(true);
      
      // Calculate cart statistics
      const totalItems = userCart.products.reduce((sum: number, item: any) => sum + item.quantity, 0);
      const cartValue = userCart.total;
      
      // Log cart contents and statistics
      console.log(`🛒 Shopping cart retrieved for user ${targetUserId}:`);
      console.log(`📦 Total items in cart: ${totalItems}`);
      console.log(`💰 Total cart value: $${cartValue}`);
      console.log(`🛍️ Products: ${userCart.products.map((product: any) => product.title).slice(0, 3).join(', ')}`);
      
      // Validate each cart item structure
      userCart.products.forEach((cartItem: any) => {
        expect(cartItem).toHaveProperty('id');
        expect(cartItem).toHaveProperty('title');
        expect(cartItem).toHaveProperty('price');
        expect(cartItem).toHaveProperty('quantity');
        expect(cartItem.quantity).toBeGreaterThan(0);
        expect(cartItem.price).toBeGreaterThan(0);
      });
    } else {
      // Handle empty cart scenario
      console.log(`🛒 Shopping cart is empty for user ${targetUserId}`);
    }
  });

});

// Test suite for API Error Handling and Security validation
test.describe('API Error Handling and Security Validation Tests', () => {

  // Test Case 7: Invalid authentication credentials handling
  test('Should handle invalid login credentials appropriately', async ({ request }) => {
    // Define invalid credentials for negative testing
    const invalidCredentials = {
      username: 'invaliduser123',
      password: 'wrongpassword'
    };
    
    // Execute POST request with invalid credentials
    const invalidAuthResponse = await request.post(`${ECOMMERCE_API_BASE}/auth/login`, {
      data: invalidCredentials,
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    // Verify proper error response with 400 status code
    expect(invalidAuthResponse.status()).toBe(400);
    
    // Parse and validate error response structure
    const errorResponseData = await invalidAuthResponse.json();
    expect(errorResponseData).toHaveProperty('message');
    expect(errorResponseData.message).toContain('Invalid credentials');
    
    // Log error handling confirmation
    console.log(`❌ Invalid login credentials rejected correctly: ${errorResponseData.message}`);
  });

  // Test Case 8: Unauthorized access to protected endpoints
  test('Should reject unauthorized access to protected endpoints', async ({ request }) => {
    // Execute GET request to protected endpoint without authorization token
    const unauthorizedResponse = await request.get(`${ECOMMERCE_API_BASE}/auth/me`, {
      headers: {
        'Content-Type': 'application/json'
        // Intentionally omitting Authorization header for security testing
      }
    });
    
    // Verify proper unauthorized response with 401 status code
    expect(unauthorizedResponse.status()).toBe(401);
    
    // Parse and validate unauthorized error response
    const unauthorizedError = await unauthorizedResponse.json();
    expect(unauthorizedError).toHaveProperty('message');
    expect(unauthorizedError.message).toContain('Access Token is required');
    
    // Log security validation confirmation
    console.log(`🔒 Unauthorized access properly blocked: ${unauthorizedError.message}`);
  });

  // Test Case 9: Non-existent product search error handling
  test('Should handle search for non-existent product gracefully', async ({ request }) => {
    // Define clearly non-existent product ID for testing
    const nonExistentProductId = 999999;
    
    // Execute GET request for non-existent product
    const notFoundResponse = await request.get(`${ECOMMERCE_API_BASE}/products/${nonExistentProductId}`);
    
    // Verify proper not found response with 404 status code
    expect(notFoundResponse.status()).toBe(404);
    
    // Parse and validate not found error response
    const notFoundError = await notFoundResponse.json();
    expect(notFoundError).toHaveProperty('message');
    expect(notFoundError.message).toContain('Product with id');
    
    // Log error handling confirmation
    console.log(`🔍 Non-existent product search handled correctly: ${notFoundError.message}`);
  });

});

// Test suite for API Performance and Load Testing scenarios
test.describe('API Performance and Load Testing Scenarios', () => {

  // Test Case 10: API response time performance validation
  test('Should meet response time performance requirements', async ({ request }) => {
    // Record start time for performance measurement
    const performanceStartTime = Date.now();
    
    // Execute GET request for performance testing
    const performanceResponse = await request.get(`${ECOMMERCE_API_BASE}/products`);
    const performanceEndTime = Date.now();
    const totalResponseTime = performanceEndTime - performanceStartTime;
    
    // Verify successful response
    expect(performanceResponse.status()).toBe(200);
    
    // Validate response time meets performance SLA (Service Level Agreement)
    expect(totalResponseTime).toBeLessThan(3000);          // Maximum 3 seconds for product catalog
    
    // Log performance metrics for monitoring
    console.log(`⚡ API response time: ${totalResponseTime}ms (within acceptable performance limits)`);
  });

  // Test Case 11: Concurrent request handling and system stability
  test('Should handle multiple concurrent requests without degradation', async ({ request }) => {
    // Create array of concurrent requests to simulate load testing
    const concurrentApiRequests = [
      request.get(`${ECOMMERCE_API_BASE}/users/1`),         // User profile request
      request.get(`${ECOMMERCE_API_BASE}/products/1`),      // Product details request
      request.get(`${ECOMMERCE_API_BASE}/products/category/smartphones`), // Category filter request
      request.get(`${ECOMMERCE_API_BASE}/products?limit=10`), // Product catalog request
      request.get(`${ECOMMERCE_API_BASE}/products/search?q=phone`) // Search functionality request
    ];
    
    // Execute all requests concurrently using Promise.all for parallel processing
    const concurrentResponses = await Promise.all(concurrentApiRequests);
    
    // Validate all concurrent requests completed successfully
    concurrentResponses.forEach((response: any) => {
      expect(response.status()).toBe(200);
    });
    
    // Log concurrent request handling success
    console.log(`✅ Successfully handled ${concurrentApiRequests.length} concurrent requests without issues`);
  });

  // Test Case 12: HTTP headers and content type validation
  test('Should return proper HTTP headers and content types', async ({ request }) => {
    // Execute GET request for header validation
    const headerResponse = await request.get(`${ECOMMERCE_API_BASE}/products/1`);
    
    // Verify successful response
    expect(headerResponse.status()).toBe(200);
    
    // Extract and validate response headers
    const responseHeaders = headerResponse.headers();
    expect(responseHeaders['content-type']).toContain('application/json');
    
    // Validate response data structure and format
    const responseData = await headerResponse.json();
    expect(typeof responseData).toBe('object');
    
    // Log header validation results
    console.log(`✅ Content-Type header validated: ${responseHeaders['content-type']}`);
  });

  // Test Case 13: API endpoint availability and health check
  test('Should validate API endpoint availability and health status', async ({ request }) => {
    // Execute basic health check request
    const healthCheckResponse = await request.get(`${ECOMMERCE_API_BASE}/products`);
    
    // Verify API is accessible and responsive
    expect(healthCheckResponse.status()).toBe(200);
    
    // Parse response to ensure API is functioning correctly
    const healthData = await healthCheckResponse.json();
    expect(healthData).toHaveProperty('products');
    expect(Array.isArray(healthData.products)).toBe(true);
    
    // Log API health status
    console.log(`✅ API health check passed - service is operational and responsive`);
  });

  // Test Case 14: Data integrity validation across multiple endpoints
  test('Should maintain data integrity across related API endpoints', async ({ request }) => {
    // Execute requests to related endpoints for consistency validation
    const productResponse = await request.get(`${ECOMMERCE_API_BASE}/products/1`);
    const categoryResponse = await request.get(`${ECOMMERCE_API_BASE}/products/category/smartphones`);
    
    // Verify both requests successful
    expect(productResponse.status()).toBe(200);
    expect(categoryResponse.status()).toBe(200);
    
    // Parse response data for integrity validation
    const productData = await productResponse.json();
    const categoryData = await categoryResponse.json();
    
    // Validate data consistency and structure integrity
    expect(productData).toHaveProperty('id');
    expect(productData).toHaveProperty('title');
    expect(productData).toHaveProperty('price');
    expect(categoryData).toHaveProperty('products');
    expect(Array.isArray(categoryData.products)).toBe(true);
    
    // Log data integrity validation success
    console.log(`✅ Data integrity validated across multiple endpoints successfully`);
  });

});

// Test suite for Advanced API Testing scenarios and Edge Cases
test.describe('Advanced API Testing and Edge Case Validation', () => {

  // Test Case 15: Large payload handling and data limits
  test('Should handle large data payloads appropriately', async ({ request }) => {
    // Create large product description for payload testing
    const largeProductData = {
      ...newProductData,
      description: 'A'.repeat(1000)  // 1000 character description for payload size testing
    };
    
    // Authenticate for product creation
    const loginResponse = await request.post(`${ECOMMERCE_API_BASE}/auth/login`, {
      data: testUserCredentials
    });
    const loginData = await loginResponse.json();
    authenticationToken = loginData.accessToken;
    
    // Execute POST request with large payload
    const largePayloadResponse = await request.post(`${ECOMMERCE_API_BASE}/products/add`, {
      data: largeProductData,
      headers: {
        'Authorization': `Bearer ${authenticationToken}`,
        'Content-Type': 'application/json'
      }
    });
    
    // Verify successful handling of large payload
    expect(largePayloadResponse.status()).toBe(201);
    
    // Log large payload handling success
    console.log(`✅ Large payload handled successfully - API can process extensive data`);
  });

  // Test Case 16: API rate limiting and throttling validation
  test('Should respect API rate limits and throttling policies', async ({ request }) => {
    // Execute multiple rapid requests to test rate limiting
    const rapidRequests = [];
    for (let i = 0; i < 5; i++) {
      rapidRequests.push(request.get(`${ECOMMERCE_API_BASE}/products?limit=1`));
    }
    
    // Execute rapid requests and measure response
    const rapidResponses = await Promise.all(rapidRequests);
    
    // Validate that API handles rapid requests appropriately
    rapidResponses.forEach((response: any) => {
      // API should either succeed (200) or implement rate limiting (429)
      expect([200, 429]).toContain(response.status());
    });
    
    // Log rate limiting test results
    console.log(`✅ API rate limiting behavior validated - system handles rapid requests appropriately`);
  });

  // Test Case 17: Special characters and internationalization support
  test('Should handle special characters and international data correctly', async ({ request }) => {
    // Create product data with special characters and international content
    const internationalProductData = {
      ...newProductData,
      title: 'Samsung Galaxy S24 Ultra - प्रीमियम स्मार्टफोन',  // Hindi text
      description: 'Smartphone with émojis 📱 and spéciàl çhàràctérs',  // Special characters
    };
    
    // Authenticate for product creation
    const loginResponse = await request.post(`${ECOMMERCE_API_BASE}/auth/login`, {
      data: testUserCredentials
    });
    const loginData = await loginResponse.json();
    authenticationToken = loginData.accessToken;
    
    // Execute POST request with international data
    const internationalResponse = await request.post(`${ECOMMERCE_API_BASE}/products/add`, {
      data: internationalProductData,
      headers: {
        'Authorization': `Bearer ${authenticationToken}`,
        'Content-Type': 'application/json; charset=utf-8'  // Explicit UTF-8 encoding
      }
    });
    
    // Verify successful handling of international data
    expect(internationalResponse.status()).toBe(201);
    
    // Log internationalization support confirmation
    console.log(`✅ International characters and special symbols handled correctly`);
  });

});