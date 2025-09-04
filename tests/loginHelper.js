const { expect } = require('@playwright/test');

const login = async (page, username = 'standard_user', password = 'secret_sauce') => {
  await page.goto('https://www.saucedemo.com/');
  await page.locator('input[data-test="username"]').fill("standard_user");
  await page.locator('input[data-test="password"]').fill("secret_sauce");
  await page.locator('input[data-test="login-button"]').click();
  await expect(page).toHaveURL('https://www.saucedemo.com/inventory.html');
};

module.exports = { login };