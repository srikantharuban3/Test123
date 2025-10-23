const { chromium, firefox, webkit } = require('playwright');
const fs = require('fs-extra');
const path = require('path');

// Test configuration
const config = {
  baseURL: 'https://parabank.parasoft.com/parabank',
  timeout: 30000,
  browser: process.env.BROWSER || 'chromium',
  headless: process.env.CI === 'true',
  screenshotPath: './screenshots',
  reportsPath: './reports'
};

// Test data
const testData = {
  firstName: 'AutoTest',
  lastName: 'User',
  address: '123 Automation Street',
  city: 'Test City',
  state: 'CA',
  zipCode: '12345',
  phone: '555-000-0001',
  ssn: '123-45-6789',
  username: `testuser${Date.now().toString().slice(-6)}`, // Unique 10-char username
  password: 'AutoTest123!'
};

class TestRunner {
  constructor() {
    this.results = {
      testCases: [],
      summary: {
        total: 0,
        passed: 0,
        failed: 0,
        startTime: new Date().toISOString(),
        endTime: null,
        duration: 0
      }
    };
    this.browser = null;
    this.page = null;
  }

  async setup() {
    console.log(`🚀 Setting up ${config.browser} browser...`);
    
    // Create directories
    await fs.ensureDir(config.screenshotPath);
    await fs.ensureDir(config.reportsPath);
    
    // Launch browser
    switch (config.browser) {
      case 'firefox':
        this.browser = await firefox.launch({ headless: config.headless });
        break;
      case 'webkit':
        this.browser = await webkit.launch({ headless: config.headless });
        break;
      default:
        this.browser = await chromium.launch({ headless: config.headless });
    }
    
    this.page = await this.browser.newPage();
    this.page.setDefaultTimeout(config.timeout);
    
    console.log(`✅ Browser setup complete`);
  }

  async teardown() {
    if (this.browser) {
      await this.browser.close();
      console.log(`🔒 Browser closed`);
    }
  }

  async takeScreenshot(name) {
    const screenshotPath = path.join(config.screenshotPath, `${name}.png`);
    await this.page.screenshot({ path: screenshotPath, fullPage: true });
    console.log(`📸 Screenshot saved: ${screenshotPath}`);
    return screenshotPath;
  }

  async executeTC001() {
    const testCase = {
      id: 'TC001',
      description: 'Verify that user can register a new customer',
      status: 'RUNNING',
      steps: [],
      startTime: new Date().toISOString(),
      endTime: null,
      error: null,
      screenshots: []
    };

    try {
      console.log(`🧪 Executing TC001: User Registration Test`);

      // Step 1: Navigate to ParaBank
      console.log(`📍 Step 1: Navigating to ${config.baseURL}`);
      await this.page.goto(`${config.baseURL}/index.htm`);
      await this.page.waitForLoadState('networkidle');
      
      testCase.steps.push({
        step: 1,
        description: 'Navigate to ParaBank homepage',
        status: 'PASS',
        screenshot: await this.takeScreenshot('step1-homepage')
      });

      // Step 2: Click Register link
      console.log(`🔗 Step 2: Clicking Register link`);
      await this.page.click('a[href*="register.htm"]');
      await this.page.waitForLoadState('networkidle');
      
      testCase.steps.push({
        step: 2,
        description: 'Click Register link',
        status: 'PASS',
        screenshot: await this.takeScreenshot('step2-register-page')
      });

      // Step 3: Fill registration form
      console.log(`📝 Step 3: Filling registration form`);
      await this.page.fill('#customer\\.firstName', testData.firstName);
      await this.page.fill('#customer\\.lastName', testData.lastName);
      await this.page.fill('#customer\\.address\\.street', testData.address);
      await this.page.fill('#customer\\.address\\.city', testData.city);
      await this.page.fill('#customer\\.address\\.state', testData.state);
      await this.page.fill('#customer\\.address\\.zipCode', testData.zipCode);
      await this.page.fill('#customer\\.phoneNumber', testData.phone);
      await this.page.fill('#customer\\.ssn', testData.ssn);
      await this.page.fill('#customer\\.username', testData.username);
      await this.page.fill('#customer\\.password', testData.password);
      await this.page.fill('#repeatedPassword', testData.password);

      testCase.steps.push({
        step: 3,
        description: `Fill registration form with username: ${testData.username}`,
        status: 'PASS',
        screenshot: await this.takeScreenshot('step3-form-filled')
      });

      // Step 4: Submit form
      console.log(`✉️ Step 4: Submitting registration form`);
      await this.page.click('input[value="Register"]');
      await this.page.waitForLoadState('networkidle');

      testCase.steps.push({
        step: 4,
        description: 'Submit registration form',
        status: 'PASS',
        screenshot: await this.takeScreenshot('step4-form-submitted')
      });

      // Step 5: Verify registration success
      console.log(`✅ Step 5: Verifying registration success`);
      
      // Wait for welcome message
      await this.page.waitForSelector(`h1:has-text("Welcome ${testData.username}")`, { timeout: 10000 });
      
      // Verify multiple success indicators
      const welcomeMessage = await this.page.textContent(`h1:has-text("Welcome ${testData.username}")`);
      const successMessage = await this.page.textContent('text=Your account was created successfully');
      const userSidebar = await this.page.textContent(`text=Welcome ${testData.firstName} ${testData.lastName}`);

      if (welcomeMessage && successMessage && userSidebar) {
        testCase.steps.push({
          step: 5,
          description: `Verify welcome message displays "Welcome ${testData.username}"`,
          status: 'PASS',
          screenshot: await this.takeScreenshot('step5-success-verification'),
          verifications: [
            `✅ Welcome header: "${welcomeMessage}"`,
            `✅ Success message: "${successMessage}"`,
            `✅ User sidebar: "${userSidebar}"`
          ]
        });
        
        testCase.status = 'PASS';
        console.log(`🎉 TC001 PASSED - User registration successful`);
      } else {
        throw new Error('Registration verification failed - missing success indicators');
      }

    } catch (error) {
      console.error(`❌ TC001 FAILED: ${error.message}`);
      testCase.status = 'FAIL';
      testCase.error = error.message;
      testCase.steps.push({
        step: testCase.steps.length + 1,
        description: 'Test failed with error',
        status: 'FAIL',
        error: error.message,
        screenshot: await this.takeScreenshot('error-state')
      });
    }

    testCase.endTime = new Date().toISOString();
    this.results.testCases.push(testCase);
    
    // Update summary
    this.results.summary.total++;
    if (testCase.status === 'PASS') {
      this.results.summary.passed++;
    } else {
      this.results.summary.failed++;
    }

    return testCase;
  }

  async run() {
    console.log(`🚀 Starting Test Execution - Browser: ${config.browser}`);
    
    try {
      await this.setup();
      
      // Execute test cases
      await this.executeTC001();
      
      // Finalize results
      this.results.summary.endTime = new Date().toISOString();
      this.results.summary.duration = new Date(this.results.summary.endTime) - new Date(this.results.summary.startTime);
      
      console.log(`📊 Test Execution Complete:`);
      console.log(`   Total: ${this.results.summary.total}`);
      console.log(`   Passed: ${this.results.summary.passed}`);
      console.log(`   Failed: ${this.results.summary.failed}`);
      console.log(`   Success Rate: ${((this.results.summary.passed / this.results.summary.total) * 100).toFixed(1)}%`);
      
      // Save results
      await this.saveResults();
      
    } catch (error) {
      console.error(`💥 Test execution failed: ${error.message}`);
      process.exit(1);
    } finally {
      await this.teardown();
    }
  }

  async saveResults() {
    // Save JSON results
    const resultsPath = './test-results.json';
    await fs.writeJSON(resultsPath, this.results, { spaces: 2 });
    console.log(`💾 Results saved to: ${resultsPath}`);

    // Create markdown summary
    const summary = this.generateMarkdownSummary();
    await fs.writeFile('./test-summary.md', summary);
    console.log(`📄 Summary saved to: test-summary.md`);

    // Copy HTML report to reports directory
    if (await fs.pathExists('./TestExecutionReport.html')) {
      await fs.copy('./TestExecutionReport.html', path.join(config.reportsPath, 'TestExecutionReport.html'));
    }
  }

  generateMarkdownSummary() {
    const { summary, testCases } = this.results;
    const successRate = ((summary.passed / summary.total) * 100).toFixed(1);
    
    let markdown = `# Test Execution Summary\n\n`;
    markdown += `**Browser:** ${config.browser}\n`;
    markdown += `**Execution Time:** ${new Date(summary.startTime).toLocaleString()}\n`;
    markdown += `**Duration:** ${Math.round(summary.duration / 1000)} seconds\n\n`;
    
    markdown += `## Results Overview\n\n`;
    markdown += `| Metric | Value |\n`;
    markdown += `|--------|-------|\n`;
    markdown += `| Total Tests | ${summary.total} |\n`;
    markdown += `| Passed | ${summary.passed} |\n`;
    markdown += `| Failed | ${summary.failed} |\n`;
    markdown += `| Success Rate | ${successRate}% |\n\n`;
    
    markdown += `## Test Cases\n\n`;
    
    testCases.forEach(tc => {
      const statusIcon = tc.status === 'PASS' ? '✅' : '❌';
      markdown += `### ${statusIcon} ${tc.id} - ${tc.description}\n\n`;
      markdown += `**Status:** ${tc.status}\n`;
      
      if (tc.error) {
        markdown += `**Error:** ${tc.error}\n`;
      }
      
      markdown += `**Steps Executed:**\n`;
      tc.steps.forEach(step => {
        const stepIcon = step.status === 'PASS' ? '✅' : '❌';
        markdown += `- ${stepIcon} Step ${step.step}: ${step.description}\n`;
      });
      
      markdown += `\n`;
    });
    
    return markdown;
  }
}

// Run the tests
if (require.main === module) {
  const runner = new TestRunner();
  runner.run().catch(error => {
    console.error('Test execution failed:', error);
    process.exit(1);
  });
}

module.exports = TestRunner;