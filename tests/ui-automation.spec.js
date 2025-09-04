// Import Playwright test framework and assertion utilities for comprehensive UI testing
const { test, expect } = require("@playwright/test");

// Import login helper function from separate module for code reusability and maintainability
const { login } = require("./loginhelper.js"); // import the login helper

// Test Case 1: Validate login functionality with invalid credentials
// Purpose: Ensure application properly handles and displays error messages for incorrect login attempts
test("Login to saucedemo main site with invalid credentials", async ({ page }) => {
  // Navigate to the SauceDemo application homepage
  await page.goto("https://www.saucedemo.com/");
  
  // Input invalid username into the username field using data-test attribute selector
  await page.locator('input[data-test="username"]').fill("986987");
  
  // Input invalid password into the password field using data-test attribute selector
  await page.locator('input[data-test="password"]').fill("111");
  
  // Click the login button to submit the invalid credentials
  await page.locator('input[data-test="login-button"]').click();
  
  // Locate the error message element that should appear after failed login attempt
  const errorMessage = page.locator('[data-test="error"]');
  
  // Assert that the error message is visible on the page
  await expect(errorMessage).toBeVisible();
  
  // Verify that the error message displays the expected text for invalid credentials
  await expect(errorMessage).toHaveText(
    "Epic sadface: Username and password do not match any user in this service"
  );
});

// Test Case 2: Validate successful login with correct credentials
// Purpose: Ensure users can successfully log into the application with valid credentials
test("Login to SauceDemo with valid credentials", async ({ page }) => {
  // Navigate to the SauceDemo application homepage
  await page.goto("https://www.saucedemo.com/");

  // Input valid username (standard_user) into the username field
  await page.locator('input[data-test="username"]').fill("standard_user");
  
  // Input valid password (secret_sauce) into the password field
  await page.locator('input[data-test="password"]').fill("secret_sauce");

  // Click the login button to submit the valid credentials
  await page.locator('input[data-test="login-button"]').click();

  // Note: Additional assertions could be added here to verify successful login
  // such as checking URL redirect or presence of inventory page elements
});

// Test Case 3: Verify add to cart functionality works correctly
// Purpose: Ensure users can successfully add products to their shopping cart
test("verify if add to cart functionality is working", async ({ page }) => {
  // Call the login helper function to authenticate user before testing cart functionality
  await login(page);
  
  // Click the "Add to cart" button for Sauce Labs Backpack product
  await page.click('[data-test="add-to-cart-sauce-labs-backpack"]');
  
  // Wait for the button to change from "Add to cart" to "Remove" indicating successful addition
  // Using conditional wait with 10 second timeout to handle potential delays
  await page.waitForSelector('[data-test="remove-sauce-labs-backpack"]', { timeout: 10000 });
});

// Test Case 4: Comprehensive cart verification after adding product
// Purpose: Validate that products appear correctly in cart with all expected details
test("Verify product is showing in cart after adding", async ({ page }) => {
  // Authenticate user using login helper function
  await login(page);
  
  // Wait for inventory page to fully load by checking for inventory items
  await page.waitForSelector('[data-test="inventory-item"]');
  
  // Click add to cart button for the Sauce Labs Backpack product
  await page.click('[data-test="add-to-cart-sauce-labs-backpack"]');
  
  // Wait for button state change to "Remove" with extended timeout for reliability
  await page.waitForSelector('[data-test="remove-sauce-labs-backpack"]', { timeout: 15000 });
  
  // Verify that the "Remove" button is now visible, confirming item was added
  await expect(page.locator('[data-test="remove-sauce-labs-backpack"]')).toBeVisible({ timeout: 10000 });
  
  // Check that shopping cart badge displays "1" indicating one item in cart
  await expect(page.locator('[data-test="shopping-cart-badge"]')).toBeVisible();
  await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveText('1');
  
  // Navigate to shopping cart by clicking the cart icon
  await page.click('[data-test="shopping-cart-link"]');
  
  // Wait for cart page to fully load using DOM content loaded state
  await page.waitForLoadState('domcontentloaded', { timeout: 10000 });
  
  // Verify we're on the cart page by checking for "Continue Shopping" button
  await expect(page.locator('[data-test="continue-shopping"]')).toBeVisible({ timeout: 5000 });
  
  // Verify the correct product (Sauce Labs Backpack) is displayed in cart
  await expect(page.locator('[data-test="item-4-title-link"]')).toHaveText('Sauce Labs Backpack');
  
  // Verify that the product price is visible in the cart
  await expect(page.locator('.inventory_item_price')).toBeVisible({ timeout: 5000 });
  
  // Verify that the remove button is present in the cart for the added item
  await expect(page.locator('[data-test="remove-sauce-labs-backpack"]')).toBeVisible({ timeout: 5000 });
});

// Test Case 5: Validate remove from cart functionality
// Purpose: Ensure users can successfully remove items from their shopping cart
test("Verify product is getting removed from cart after adding", async ({ page }) => {
  // Authenticate user using login helper function
  await login(page);
  
  // Wait for inventory page to load completely
  await page.waitForSelector('[data-test="inventory-item"]');
  
  // First, add the item to cart to test removal functionality
  await page.click('[data-test="add-to-cart-sauce-labs-backpack"]');
  
  // Wait for button to change to "Remove" confirming item was added
  await page.waitForSelector('[data-test="remove-sauce-labs-backpack"]', { timeout: 10000 });
  
  // Now remove the item from cart by clicking the "Remove" button
  await page.click('[data-test="remove-sauce-labs-backpack"]', { timeout: 10000 });
  
  // Verify the button changed back to "Add to cart" confirming successful removal
  await expect(page.locator('[data-test="add-to-cart-sauce-labs-backpack"]')).toBeVisible();
});

// Test Case 6: Error handling for broken or non-existent URLs
// Purpose: Ensure application gracefully handles navigation to invalid pages
test("Test broken URL error handling", async ({ page }) => {
  // Attempt to navigate to a non-existent page on the SauceDemo domain
  await page.goto("https://www.saucedemo.com/nonexistent-page", { timeout: 15000 });
  
  // Wait for DOM content to load with extended timeout
  await page.waitForLoadState('domcontentloaded', { timeout: 10000 });
  
  // Wait for network to be idle ensuring all resources are loaded
  await page.waitForLoadState('networkidle', { timeout: 5000 });
  
  // Verify we're still on the SauceDemo domain (no redirect to external error page)
  const currentUrl = page.url();
  expect(currentUrl).toContain('saucedemo.com');
  
  // Check that the page has content (not completely blank)
  const pageContent = await page.content();
  expect(pageContent.length).toBeGreaterThan(0);
  
  // Verify basic page structure exists (body element is present)
  await expect(page.locator('body')).toBeVisible({ timeout: 10000 });
});

// Test Case 7: Performance testing with performance_glitch_user
// Purpose: Validate application behavior with users that experience performance issues
test("Test performance glitch user with timeout handling", async ({ page }) => {
  // Navigate to the SauceDemo login page
  await page.goto("https://www.saucedemo.com/");
  
  // Input performance_glitch_user credentials which simulates slow performance
  await page.locator('input[data-test="username"]').fill("performance_glitch_user");
  await page.locator('input[data-test="password"]').fill("secret_sauce");
  
  // Click login button to authenticate with performance glitch user
  await page.locator('input[data-test="login-button"]').click();
  
  // Wait for page load with extended timeout due to performance issues
  await page.waitForLoadState('domcontentloaded', { timeout: 20000 });
  
  // Verify inventory items are visible despite performance delays
  await expect(page.locator('[data-test="inventory-item"]').first()).toBeVisible({ timeout: 15000 });
  
  // Additional verification that page functionality works despite performance issues
  await expect(page.locator('[data-test="add-to-cart-sauce-labs-backpack"]')).toBeVisible({ timeout: 10000 });
});

// Test Case 8: Form validation for empty login fields
// Purpose: Ensure proper validation messages appear when required fields are empty
test("Test login with empty credentials", async ({ page }) => {
  // Navigate to the SauceDemo login page
  await page.goto("https://www.saucedemo.com/");
  
  // Click login button without entering username or password (empty form submission)
  await page.locator('input[data-test="login-button"]').click();
  
  // Locate the error message element that should appear
  const errorMessage = page.locator('[data-test="error"]');
  
  // Verify error message is visible
  await expect(errorMessage).toBeVisible();
  
  // Verify the specific error message for empty username field
  await expect(errorMessage).toHaveText("Epic sadface: Username is required");
});

// Test Case 9: Product sorting functionality validation
// Purpose: Ensure product sorting feature works correctly (alphabetical order)
test("Test product sorting by name", async ({ page }) => {
  // Authenticate user before testing sorting functionality
  await login(page);
  
  // Wait for inventory page to load completely
  await page.waitForSelector('[data-test="inventory-item"]');
  
  // Click on the product sort dropdown menu
  await page.click('[data-test="product-sort-container"]');
  
  // Select "Name (A to Z)" option from the dropdown to sort alphabetically
  await page.selectOption('[data-test="product-sort-container"]', 'az');
  
  // Get the first product after sorting
  const firstProduct = page.locator('[data-test="inventory-item"]').first();
  
  // Verify that "Sauce Labs Backpack" appears first (alphabetically first product)
  await expect(firstProduct).toContainText('Sauce Labs Backpack');
});

// Test Case 10: Product price validation and format checking
// Purpose: Ensure all product prices are displayed in correct currency format
test("Test product filtering by price range", async ({ page }) => {
  // Authenticate user before testing price functionality
  await login(page);
  
  // Wait for inventory page to load completely
  await page.waitForSelector('[data-test="inventory-item"]');
  
  // Get all product price elements from the inventory page
  const priceElements = page.locator('[data-test="inventory-item-price"]');
  
  // Extract text content from all price elements
  const prices = await priceElements.allTextContents();
  
  // Verify that we have products with prices (not empty array)
  expect(prices.length).toBeGreaterThan(0);
  
  // Loop through each price and validate format ($XX.XX)
  for (const price of prices) {
    // Use regex to verify price format: dollar sign followed by digits and decimal
    expect(price).toMatch(/\$\d+\.\d{2}/);
  }
});

// Test Case 11: Checkout process initiation and navigation
// Purpose: Validate that users can successfully start the checkout process
test("Test checkout process initiation", async ({ page }) => {
  // Authenticate user before testing checkout functionality
  await login(page);
  
  // Wait for inventory page to load completely
  await page.waitForSelector('[data-test="inventory-item"]');
  
  // Add an item to cart (prerequisite for checkout)
  await page.click('[data-test="add-to-cart-sauce-labs-backpack"]');
  
  // Wait for button state change to confirm item was added
  await page.waitForSelector('[data-test="remove-sauce-labs-backpack"]', { timeout: 10000 });
  
  // Navigate to shopping cart page
  await page.click('[data-test="shopping-cart-link"]');
  
  // Click the checkout button to initiate checkout process
  await page.click('[data-test="checkout"]');
  
  // Verify we're redirected to checkout information page
  await expect(page.locator('[data-test="checkout-info-container"]')).toBeVisible();
});

// Test Case 12: Multiple items cart management
// Purpose: Validate cart functionality with multiple products
test("Test adding multiple items to cart", async ({ page }) => {
  // Authenticate user before testing multi-item cart functionality
  await login(page);
  
  // Wait for inventory page to load completely
  await page.waitForSelector('[data-test="inventory-item"]');
  
  // Add first item: Sauce Labs Backpack to cart
  await page.click('[data-test="add-to-cart-sauce-labs-backpack"]');
  
  // Add second item: Sauce Labs Bike Light to cart
  await page.click('[data-test="add-to-cart-sauce-labs-bike-light"]');
  
  // Add third item: Sauce Labs Bolt T-Shirt to cart
  await page.click('[data-test="add-to-cart-sauce-labs-bolt-t-shirt"]');
  
  // Wait for all buttons to change to "Remove" state confirming all items were added
  await page.waitForSelector('[data-test="remove-sauce-labs-backpack"]', { timeout: 10000 });
  await page.waitForSelector('[data-test="remove-sauce-labs-bike-light"]', { timeout: 10000 });
  await page.waitForSelector('[data-test="remove-sauce-labs-bolt-t-shirt"]', { timeout: 10000 });
  
  // Verify cart badge shows "3" indicating three items in cart
  await expect(page.locator('[data-test="shopping-cart-badge"]')).toBeVisible();
  await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveText('3');
});