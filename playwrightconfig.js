// @ts-check
const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',
  use: {
    headless: false, // show the browser
    
    viewport: { width: 1280, height: 720 },
    ignoreHTTPSErrors: true,
    slowMo: 1000
  },
});


// playwright.config.js


  