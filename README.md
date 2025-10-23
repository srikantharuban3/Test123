# 🧪 ParaBank Test Automation CI/CD Pipeline

## Overview
This project contains automated tests for the ParaBank application with a complete CI/CD pipeline using GitHub Actions. The tests are executed across multiple browsers (Chromium, Firefox, WebKit) and generate comprehensive HTML reports.

## 🚀 Features
- ✅ Cross-browser testing (Chromium, Firefox, WebKit)
- ✅ CI/CD pipeline with GitHub Actions
- ✅ Comprehensive HTML test reports
- ✅ Screenshot capture on test steps
- ✅ Automated test result artifacts
- ✅ Pull request integration
- ✅ Scheduled test execution
- ✅ GitHub Pages deployment for reports

## 📁 Project Structure
```
├── .github/
│   └── workflows/
│       └── test-automation.yml    # GitHub Actions workflow
├── test-runner.js                 # Main test execution script
├── generate-report.js             # HTML report generator
├── package.json                   # Node.js dependencies
├── TestSuite.md                   # Test case specifications
├── TestExecutionReport.html       # Generated test report
└── README.md                      # This file
```

## 🧪 Test Cases
### TC 001 - User Registration
Verifies that a user can successfully register a new customer account:
1. Navigate to ParaBank homepage
2. Click Register link
3. Fill registration form with unique credentials
4. Submit the form
5. Verify successful registration with welcome message

## 🔧 Local Development

### Prerequisites
- Node.js 16+ 
- npm or yarn

### Setup
```bash
# Install dependencies
npm install

# Install Playwright browsers
npx playwright install
```

### Running Tests
```bash
# Run tests on default browser (Chromium)
npm test

# Run tests on specific browser
npm run test:chromium
npm run test:firefox
npm run test:webkit

# Run tests on all browsers
npm run test:all

# Generate report after test execution
npm run report

# Run complete CI pipeline locally
npm run ci
```

## 🚀 CI/CD Pipeline

### Triggers
The GitHub Actions workflow is triggered on:
- **Push** to `main` or `develop` branches
- **Pull requests** to `main` branch
- **Manual trigger** via GitHub Actions UI
- **Scheduled runs** at 8 AM on weekdays

### Pipeline Steps
1. **Setup Environment**
   - Checkout repository
   - Setup Node.js 18
   - Install dependencies
   - Install Playwright browsers

2. **Test Execution**
   - Run tests across multiple browsers
   - Capture screenshots
   - Generate test results

3. **Report Generation**
   - Create HTML test reports
   - Generate markdown summaries
   - Upload artifacts

4. **Results Publishing**
   - Upload screenshots and reports
   - Deploy reports to GitHub Pages
   - Comment on pull requests with results

### Artifacts
The pipeline generates the following artifacts:
- **Test Reports** (HTML) - 30 days retention
- **Screenshots** - 7 days retention
- **Test Results** (JSON/Markdown) - 30 days retention

## 📊 Test Reports
Test reports include:
- ✅ Execution summary with pass/fail counts
- ✅ Interactive charts and graphs
- ✅ Detailed step-by-step execution logs
- ✅ Screenshots for each test step
- ✅ Error details and stack traces
- ✅ Browser and environment information
- ✅ Execution timing and performance metrics

## 🔗 GitHub Actions Integration

### Viewing Results
1. Go to **Actions** tab in GitHub repository
2. Select the **ParaBank Test Automation CI/CD** workflow
3. Click on a specific run to view details
4. Download artifacts to access reports and screenshots

### Pull Request Integration
- Test results are automatically commented on PRs
- Reports are generated for each browser
- Status checks prevent merging if tests fail

## 📈 Monitoring & Notifications
- Test results are posted as PR comments
- Artifacts are retained for analysis
- Scheduled runs provide continuous monitoring
- GitHub Pages hosts the latest test reports

## 🛠️ Configuration

### Environment Variables
- `BROWSER`: Target browser (chromium, firefox, webkit)
- `CI`: Set to 'true' for headless execution
- `GITHUB_TOKEN`: For GitHub Pages deployment (automatically provided)

### Customization
You can customize the pipeline by:
- Modifying test data in `test-runner.js`
- Adding new test cases
- Adjusting browser matrix in workflow
- Configuring different triggers
- Customizing report templates

## 📝 Adding New Tests
1. Add test case to `TestSuite.md`
2. Implement test method in `test-runner.js`
3. Update report generation if needed
4. Commit and push changes
5. Pipeline will automatically execute new tests

## 🚨 Troubleshooting
- Check GitHub Actions logs for detailed error messages
- Review artifact downloads for screenshots and reports
- Ensure ParaBank website is accessible
- Verify browser installation in CI environment

## 📋 Best Practices
- ✅ Use unique test data for each run
- ✅ Implement proper wait strategies
- ✅ Capture screenshots on failures
- ✅ Keep test cases independent
- ✅ Use descriptive test and step names
- ✅ Maintain clean test data

## 🤝 Contributing
1. Fork the repository
2. Create a feature branch
3. Add/modify tests
4. Ensure all tests pass
5. Submit a pull request

## 📞 Support
For issues or questions:
- Create GitHub issues
- Review workflow logs
- Check artifact downloads
- Consult Playwright documentation
