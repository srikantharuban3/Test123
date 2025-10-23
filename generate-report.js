const fs = require('fs-extra');
const path = require('path');

class ReportGenerator {
  constructor() {
    this.results = null;
    this.reportsPath = './reports';
  }

  async loadResults() {
    try {
      this.results = await fs.readJSON('./test-results.json');
      console.log('📊 Test results loaded successfully');
    } catch (error) {
      console.error('❌ Failed to load test results:', error.message);
      throw error;
    }
  }

  async generateHTMLReport() {
    if (!this.results) {
      throw new Error('No test results loaded');
    }

    const { summary, testCases } = this.results;
    const successRate = ((summary.passed / summary.total) * 100).toFixed(1);
    const browser = process.env.BROWSER || 'chromium';
    
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CI/CD Test Execution Report - ParaBank Automation</title>
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            margin: 0;
            padding: 20px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: #333;
            min-height: 100vh;
        }
        .container {
            max-width: 1200px;
            margin: 0 auto;
            background-color: white;
            padding: 30px;
            border-radius: 15px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
        }
        .header {
            text-align: center;
            margin-bottom: 30px;
            padding-bottom: 20px;
            border-bottom: 3px solid #007bff;
        }
        .header h1 {
            color: #007bff;
            margin: 0;
            font-size: 2.5em;
            text-shadow: 2px 2px 4px rgba(0,0,0,0.1);
        }
        .ci-badge {
            display: inline-block;
            background: linear-gradient(135deg, #28a745 0%, #20c997 100%);
            color: white;
            padding: 8px 16px;
            border-radius: 20px;
            font-weight: bold;
            margin: 10px 5px;
            box-shadow: 0 4px 8px rgba(0,0,0,0.1);
        }
        .summary {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
            margin-bottom: 30px;
        }
        .summary-card {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 20px;
            border-radius: 15px;
            text-align: center;
            box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
            transform: translateY(0);
            transition: transform 0.3s ease;
        }
        .summary-card:hover {
            transform: translateY(-5px);
        }
        .summary-card.success {
            background: linear-gradient(135deg, #28a745 0%, #20c997 100%);
        }
        .summary-card.danger {
            background: linear-gradient(135deg, #dc3545 0%, #e74c3c 100%);
        }
        .summary-card h3 {
            margin: 0 0 10px 0;
            font-size: 1.2em;
        }
        .summary-card .value {
            font-size: 2.5em;
            font-weight: bold;
            text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
        }
        .charts-container {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 30px;
            margin: 30px 0;
        }
        .chart-container {
            background: white;
            padding: 20px;
            border-radius: 15px;
            box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
        }
        .test-case {
            margin-bottom: 30px;
            border: 1px solid #ddd;
            border-radius: 15px;
            overflow: hidden;
            box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
            transition: transform 0.3s ease;
        }
        .test-case:hover {
            transform: translateY(-2px);
        }
        .test-case-header {
            background: linear-gradient(135deg, #28a745 0%, #20c997 100%);
            color: white;
            padding: 20px;
            font-weight: bold;
            font-size: 1.2em;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .test-case-header.failed {
            background: linear-gradient(135deg, #dc3545 0%, #e74c3c 100%);
        }
        .test-case-body {
            padding: 25px;
        }
        .test-steps {
            margin: 20px 0;
        }
        .step {
            margin: 15px 0;
            padding: 15px;
            background-color: #f8f9fa;
            border-left: 5px solid #28a745;
            border-radius: 8px;
            transition: all 0.3s ease;
        }
        .step:hover {
            background-color: #e9ecef;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .step.failed {
            border-left-color: #dc3545;
            background-color: #ffe6e6;
        }
        .step-header {
            font-weight: bold;
            color: #495057;
            margin-bottom: 8px;
        }
        .status {
            font-weight: bold;
            padding: 6px 12px;
            border-radius: 25px;
            color: white;
            display: inline-block;
            margin: 5px 0;
            box-shadow: 0 2px 4px rgba(0,0,0,0.2);
        }
        .status.pass {
            background: linear-gradient(135deg, #28a745 0%, #20c997 100%);
        }
        .status.fail {
            background: linear-gradient(135deg, #dc3545 0%, #e74c3c 100%);
        }
        .metadata {
            background: linear-gradient(135deg, #e9ecef 0%, #f8f9fa 100%);
            padding: 20px;
            border-radius: 10px;
            margin: 15px 0;
            border: 1px solid #dee2e6;
        }
        .verification {
            background: linear-gradient(135deg, #d1ecf1 0%, #bee5eb 100%);
            border: 1px solid #bee5eb;
            padding: 20px;
            border-radius: 10px;
            margin: 15px 0;
        }
        .verification h4 {
            color: #0c5460;
            margin-top: 0;
        }
        .screenshot-gallery {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 15px;
            margin: 20px 0;
        }
        .screenshot {
            border: 2px solid #dee2e6;
            border-radius: 8px;
            overflow: hidden;
            transition: transform 0.3s ease;
        }
        .screenshot:hover {
            transform: scale(1.05);
            border-color: #007bff;
        }
        .screenshot img {
            width: 100%;
            height: auto;
            display: block;
        }
        .footer {
            text-align: center;
            margin-top: 40px;
            padding-top: 30px;
            border-top: 2px solid #dee2e6;
            color: #666;
            background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
            border-radius: 10px;
            padding: 20px;
        }
        .execution-info {
            background: linear-gradient(135deg, #17a2b8 0%, #138496 100%);
            color: white;
            padding: 20px;
            border-radius: 10px;
            margin: 20px 0;
        }
        .browser-info {
            display: inline-block;
            background: rgba(255,255,255,0.2);
            padding: 5px 15px;
            border-radius: 20px;
            margin: 5px;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🚀 CI/CD Test Execution Report</h1>
            <div class="ci-badge">GitHub Actions</div>
            <div class="ci-badge">Automated Pipeline</div>
            <div class="ci-badge">Cross-Browser Testing</div>
            <p><strong>Project:</strong> ParaBank Automation Testing</p>
            <p><strong>Execution Date:</strong> ${new Date(summary.startTime).toLocaleString()}</p>
            <p><strong>Environment:</strong> https://parabank.parasoft.com/parabank</p>
        </div>

        <div class="execution-info">
            <h3>🔧 Execution Details</h3>
            <div class="browser-info">Browser: ${browser.toUpperCase()}</div>
            <div class="browser-info">Duration: ${Math.round(summary.duration / 1000)}s</div>
            <div class="browser-info">CI/CD: GitHub Actions</div>
            <div class="browser-info">Headless: ${process.env.CI === 'true' ? 'Yes' : 'No'}</div>
        </div>

        <div class="summary">
            <div class="summary-card">
                <h3>📊 Total Test Cases</h3>
                <div class="value">${summary.total}</div>
            </div>
            <div class="summary-card success">
                <h3>✅ Passed</h3>
                <div class="value">${summary.passed}</div>
            </div>
            <div class="summary-card danger">
                <h3>❌ Failed</h3>
                <div class="value">${summary.failed}</div>
            </div>
            <div class="summary-card ${successRate == 100 ? 'success' : 'danger'}">
                <h3>📈 Success Rate</h3>
                <div class="value">${successRate}%</div>
            </div>
        </div>

        <div class="charts-container">
            <div class="chart-container">
                <canvas id="testResultsChart"></canvas>
            </div>
            <div class="chart-container">
                <canvas id="statusDistribution"></canvas>
            </div>
        </div>

        ${this.generateTestCasesHTML(testCases)}

        <div class="footer">
            <h3>🤖 Automated by GitHub Actions</h3>
            <p>Report generated automatically by CI/CD Pipeline</p>
            <p>Execution completed at: ${new Date(summary.endTime).toLocaleString()}</p>
            <p>Powered by Playwright Test Automation Framework</p>
        </div>
    </div>

    <script>
        // Test Results Bar Chart
        const ctx1 = document.getElementById('testResultsChart').getContext('2d');
        new Chart(ctx1, {
            type: 'bar',
            data: {
                labels: ['Total Tests', 'Passed', 'Failed', 'Success Rate %'],
                datasets: [{
                    label: 'Test Results',
                    data: [${summary.total}, ${summary.passed}, ${summary.failed}, ${successRate}],
                    backgroundColor: [
                        'rgba(54, 162, 235, 0.8)',
                        'rgba(40, 167, 69, 0.8)',
                        'rgba(220, 53, 69, 0.8)',
                        'rgba(40, 167, 69, 0.8)'
                    ],
                    borderColor: [
                        'rgba(54, 162, 235, 1)',
                        'rgba(40, 167, 69, 1)',
                        'rgba(220, 53, 69, 1)',
                        'rgba(40, 167, 69, 1)'
                    ],
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    title: {
                        display: true,
                        text: 'Test Execution Results',
                        font: { size: 16, weight: 'bold' }
                    },
                    legend: { display: false }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100
                    }
                }
            }
        });

        // Status Distribution Pie Chart
        const ctx2 = document.getElementById('statusDistribution').getContext('2d');
        new Chart(ctx2, {
            type: 'doughnut',
            data: {
                labels: ['Passed', 'Failed'],
                datasets: [{
                    data: [${summary.passed}, ${summary.failed}],
                    backgroundColor: [
                        'rgba(40, 167, 69, 0.8)',
                        'rgba(220, 53, 69, 0.8)'
                    ],
                    borderColor: [
                        'rgba(40, 167, 69, 1)',
                        'rgba(220, 53, 69, 1)'
                    ],
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    title: {
                        display: true,
                        text: 'Test Status Distribution',
                        font: { size: 16, weight: 'bold' }
                    },
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    </script>
</body>
</html>`;

    await fs.ensureDir(this.reportsPath);
    const reportPath = path.join(this.reportsPath, 'TestExecutionReport.html');
    await fs.writeFile(reportPath, html);
    
    // Also create in root for CI artifact
    await fs.writeFile('./TestExecutionReport.html', html);
    
    console.log(`📄 HTML report generated: ${reportPath}`);
    return reportPath;
  }

  generateTestCasesHTML(testCases) {
    return testCases.map(tc => {
      const statusClass = tc.status === 'PASS' ? '' : 'failed';
      const statusIcon = tc.status === 'PASS' ? '✅' : '❌';
      
      const stepsHTML = tc.steps.map(step => {
        const stepClass = step.status === 'PASS' ? '' : 'failed';
        const stepIcon = step.status === 'PASS' ? '✅' : '❌';
        
        return `
          <div class="step ${stepClass}">
            <div class="step-header">${stepIcon} Step ${step.step}: ${step.description}</div>
            ${step.error ? `<div style="color: #dc3545; margin-top: 8px;"><strong>Error:</strong> ${step.error}</div>` : ''}
            ${step.verifications ? `<div style="margin-top: 8px;">${step.verifications.map(v => `<div>${v}</div>`).join('')}</div>` : ''}
          </div>
        `;
      }).join('');

      return `
        <div class="test-case">
          <div class="test-case-header ${statusClass}">
            <span>${tc.id} - ${tc.description}</span>
            <span class="status ${tc.status.toLowerCase()}">${statusIcon} ${tc.status}</span>
          </div>
          <div class="test-case-body">
            <div class="metadata">
              <strong>Test Case ID:</strong> ${tc.id}<br>
              <strong>Description:</strong> ${tc.description}<br>
              <strong>Start Time:</strong> ${new Date(tc.startTime).toLocaleString()}<br>
              <strong>End Time:</strong> ${new Date(tc.endTime).toLocaleString()}<br>
              <strong>Status:</strong> <span class="status ${tc.status.toLowerCase()}">${tc.status}</span><br>
              ${tc.error ? `<strong>Error:</strong> <span style="color: #dc3545;">${tc.error}</span><br>` : ''}
            </div>

            <div class="test-steps">
              <h4>📋 Test Steps Executed:</h4>
              ${stepsHTML}
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  async generate() {
    try {
      console.log('📊 Generating comprehensive test report...');
      
      await this.loadResults();
      await this.generateHTMLReport();
      
      console.log('✅ Report generation completed successfully');
      
    } catch (error) {
      console.error('❌ Report generation failed:', error.message);
      throw error;
    }
  }
}

// Run the report generator
if (require.main === module) {
  const generator = new ReportGenerator();
  generator.generate().catch(error => {
    console.error('Report generation failed:', error);
    process.exit(1);
  });
}

module.exports = ReportGenerator;