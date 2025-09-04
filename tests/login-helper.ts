// Login Helper Module for SauceDemo E-commerce Application
// Provides reusable authentication functionality for UI test automation
// Written by Senior QA Engineer - Comprehensive error handling and validation included

import { expect, Page } from '@playwright/test';

// Application configuration constants for consistent URL management
const APPLICATION_CONFIG = {
  BASE_URL: 'https://www.saucedemo.com',
  INVENTORY_URL: 'https://www.saucedemo.com/inventory.html',
  LOGIN_TIMEOUT: 15000,          // Maximum time to wait for login completion
  PAGE_LOAD_TIMEOUT: 10000       // Maximum time to wait for page load
};

// Default user credentials for standard testing scenarios
const DEFAULT_USER_CREDENTIALS = {
  username: 'standard_user',      // Standard user with full application access
  password: 'secret_sauce',       // Default password for demo environment
  description: 'Standard user account with complete feature access'
};

// Page element selectors for login functionality - centralized for maintainability
const LOGIN_PAGE_SELECTORS = {
  USERNAME_FIELD: 'input[data-test="username"]',     // Username input field
  PASSWORD_FIELD: 'input[data-test="password"]',     // Password input field  
  LOGIN_BUTTON: 'input[data-test="login-button"]',   // Submit button for login form
  ERROR_MESSAGE: '[data-test="error"]',              // Error message container
  INVENTORY_CONTAINER: '[data-test="inventory-container"]'  // Post-login page identifier
};

/**
 * Advanced login helper function with comprehensive error handling and validation
 * Provides robust authentication for SauceDemo application with customizable credentials
 * 
 * @param page - Playwright Page object for browser interaction
 * @param username - User account name (defaults to standard_user)
 * @param password - User password (defaults to secret_sauce)
 * @param validateSuccess - Whether to validate successful login (defaults to true)
 * @returns Promise<void> - Resolves when login process completes successfully
 * 
 * @example
 * // Basic login with default credentials
 * await loginToApplication(page);
 * 
 * @example  
 * // Login with custom credentials
 * await loginToApplication(page, 'performance_glitch_user', 'secret_sauce');
 * 
 * @example
 * // Login without success validation (for negative testing)
 * await loginToApplication(page, 'invalid_user', 'wrong_password', false);
 */
export async function loginToApplication(
  page: Page, 
  username: string = DEFAULT_USER_CREDENTIALS.username, 
  password: string = DEFAULT_USER_CREDENTIALS.password,
  validateSuccess: boolean = true
): Promise<void> {
  
  try {
    // Step 1: Navigate to application login page
    console.log(`🌐 Navigating to SauceDemo application: ${APPLICATION_CONFIG.BASE_URL}`);
    await page.goto(APPLICATION_CONFIG.BASE_URL, { 
      timeout: APPLICATION_CONFIG.PAGE_LOAD_TIMEOUT,
      waitUntil: 'domcontentloaded'  // Wait for DOM to be fully loaded
    });
    
    // Step 2: Wait for login page to be fully rendered
    console.log(`⏳ Waiting for login page elements to be available`);
    await page.waitForSelector(LOGIN_PAGE_SELECTORS.USERNAME_FIELD, { 
      timeout: 5000,
      state: 'visible'  // Ensure element is visible before interaction
    });
    
    // Step 3: Clear any existing values and input username
    console.log(`👤 Entering username: ${username}`);
    await page.locator(LOGIN_PAGE_SELECTORS.USERNAME_FIELD).clear();
    await page.locator(LOGIN_PAGE_SELECTORS.USERNAME_FIELD).fill(username);
    
    // Step 4: Clear any existing values and input password  
    console.log(`🔐 Entering password for user authentication`);
    await page.locator(LOGIN_PAGE_SELECTORS.PASSWORD_FIELD).clear();
    await page.locator(LOGIN_PAGE_SELECTORS.PASSWORD_FIELD).fill(password);
    
    // Step 5: Submit login form
    console.log(`🚀 Submitting login form for user authentication`);
    await page.locator(LOGIN_PAGE_SELECTORS.LOGIN_BUTTON).click();
    
    // Step 6: Wait for login processing to complete
    console.log(`⏳ Waiting for authentication to process...`);
    await page.waitForTimeout(2000);  // Allow time for form submission processing
    
    // Step 7: Validate successful login if requested
    if (validateSuccess) {
      console.log(`✅ Validating successful login for user: ${username}`);
      
      // Validate URL redirection to inventory page
      await expect(page).toHaveURL(APPLICATION_CONFIG.INVENTORY_URL, { 
        timeout: APPLICATION_CONFIG.LOGIN_TIMEOUT 
      });
      
      // Validate inventory page content is loaded
      await expect(page.locator(LOGIN_PAGE_SELECTORS.INVENTORY_CONTAINER)).toBeVisible({ 
        timeout: APPLICATION_CONFIG.PAGE_LOAD_TIMEOUT 
      });
      
      console.log(`🎉 Login successful! User ${username} authenticated and redirected to inventory page`);
    } else {
      console.log(`⚠️ Login validation skipped as requested - used for negative testing scenarios`);
    }
    
  } catch (error) {
    // Comprehensive error handling with detailed logging
    console.error(`❌ Login process failed for user: ${username}`);
    console.error(`🔍 Error details: ${error}`);
    
    // Check if error is due to invalid credentials
    try {
      const errorElement = page.locator(LOGIN_PAGE_SELECTORS.ERROR_MESSAGE);
      const isErrorVisible = await errorElement.isVisible({ timeout: 3000 });
      
      if (isErrorVisible) {
        const errorText = await errorElement.textContent();
        console.error(`🚫 Login error message: ${errorText}`);
      }
    } catch (errorCheckFailure) {
      console.error(`⚠️ Could not retrieve error message details: ${errorCheckFailure}`);
    }
    
    // Re-throw error to ensure test fails appropriately
    throw new Error(`Login failed for user '${username}': ${error}`);
  }
}

/**
 * Specialized login function for performance testing scenarios
 * Handles users with known performance issues and implements extended timeouts
 * 
 * @param page - Playwright Page object for browser interaction
 * @param username - Performance test user account (defaults to performance_glitch_user)
 * @param password - User password (defaults to secret_sauce)
 * @returns Promise<void> - Resolves when login completes with performance considerations
 */
export async function loginToApplicationWithPerformanceHandling(
  page: Page,
  username: string = 'performance_glitch_user',
  password: string = DEFAULT_USER_CREDENTIALS.password
): Promise<void> {
  
  console.log(`⚡ Initiating performance-aware login for user: ${username}`);
  
  try {
    // Use extended timeouts for performance glitch scenarios
    const performanceTimeouts = {
      navigation: 25000,    // Extended navigation timeout
      element: 15000,       // Extended element wait timeout
      validation: 20000     // Extended validation timeout
    };
    
    // Navigate with extended timeout for slow-loading scenarios
    console.log(`🌐 Navigating to application with performance considerations`);
    await page.goto(APPLICATION_CONFIG.BASE_URL, { 
      timeout: performanceTimeouts.navigation,
      waitUntil: 'domcontentloaded'
    });
    
    // Wait for elements with extended timeout
    await page.waitForSelector(LOGIN_PAGE_SELECTORS.USERNAME_FIELD, { 
      timeout: performanceTimeouts.element 
    });
    
    // Input credentials with additional delays for slow-responding elements
    console.log(`👤 Entering credentials with performance delays`);
    await page.locator(LOGIN_PAGE_SELECTORS.USERNAME_FIELD).fill(username);
    await page.waitForTimeout(500);  // Allow processing time
    
    await page.locator(LOGIN_PAGE_SELECTORS.PASSWORD_FIELD).fill(password);
    await page.waitForTimeout(500);  // Allow processing time
    
    // Submit form and wait for extended processing time
    console.log(`🚀 Submitting login with performance considerations`);
    await page.locator(LOGIN_PAGE_SELECTORS.LOGIN_BUTTON).click();
    await page.waitForTimeout(5000);  // Extended processing wait
    
    // Validate with extended timeouts
    await expect(page).toHaveURL(APPLICATION_CONFIG.INVENTORY_URL, { 
      timeout: performanceTimeouts.validation 
    });
    
    // Wait for inventory elements with retry mechanism
    let inventoryLoaded = false;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        await expect(page.locator(LOGIN_PAGE_SELECTORS.INVENTORY_CONTAINER)).toBeVisible({ 
          timeout: 5000 
        });
        inventoryLoaded = true;
        break;
      } catch (error) {
        console.log(`⚠️ Inventory load attempt ${attempt + 1}/3 failed, retrying...`);
        await page.waitForTimeout(2000);
      }
    }
    
    if (!inventoryLoaded) {
      throw new Error('Inventory page failed to load after multiple attempts');
    }
    
    console.log(`✅ Performance-aware login successful for user: ${username}`);
    
  } catch (error) {
    console.error(`❌ Performance-aware login failed: ${error}`);
    throw error;
  }
}

/**
 * Utility function to validate current authentication state
 * Checks if user is currently logged in and on the inventory page
 * 
 * @param page - Playwright Page object for browser interaction
 * @returns Promise<boolean> - True if user is authenticated, false otherwise
 */
export async function isUserAuthenticated(page: Page): Promise<boolean> {
  try {
    // Check current URL matches inventory page
    const currentUrl = page.url();
    const isOnInventoryPage = currentUrl === APPLICATION_CONFIG.INVENTORY_URL;
    
    // Check if inventory container is visible
    const inventoryVisible = await page.locator(LOGIN_PAGE_SELECTORS.INVENTORY_CONTAINER)
      .isVisible({ timeout: 3000 });
    
    const isAuthenticated = isOnInventoryPage && inventoryVisible;
    
    console.log(`🔍 Authentication status check: ${isAuthenticated ? 'Authenticated' : 'Not authenticated'}`);
    return isAuthenticated;
    
  } catch (error) {
    console.log(`⚠️ Authentication status check failed: ${error}`);
    return false;
  }
}

/**
 * Utility function to logout current user session
 * Handles complete logout workflow including navigation and validation
 * 
 * @param page - Playwright Page object for browser interaction
 * @returns Promise<void> - Resolves when logout process completes
 */
export async function logoutFromApplication(page: Page): Promise<void> {
  try {
    console.log(`🚪 Initiating user logout process`);
    
    // Open burger menu for logout option
    await page.click('[data-test="react-burger-menu-btn"]', { timeout: 5000 });
    await page.waitForTimeout(1000);  // Allow menu animation to complete
    
    // Click logout option
    await page.click('[data-test="logout-sidebar-link"]', { timeout: 5000 });
    
    // Validate return to login page
    await expect(page).toHaveURL(APPLICATION_CONFIG.BASE_URL, { timeout: 10000 });
    await expect(page.locator(LOGIN_PAGE_SELECTORS.USERNAME_FIELD)).toBeVisible({ timeout: 5000 });
    
    console.log(`✅ User logout completed successfully`);
    
  } catch (error) {
    console.error(`❌ Logout process failed: ${error}`);
    throw error;
  }
}

// Export default login function for backward compatibility
export default loginToApplication;
