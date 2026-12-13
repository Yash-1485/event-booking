import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const reportsDir = path.join(rootDir, 'reports');
const apiResultsPath = path.join(reportsDir, 'api-results.json');
const webResultsPath = path.join(reportsDir, 'web-results.json');
const outputPath = path.join(reportsDir, 'test-report.md');

function readJsonIfExists(filePath) {
    if (!fs.existsSync(filePath)) {
        return null;
    }
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function toRelativeSuiteName(absPath) {
    return path.relative(rootDir, absPath).replace(/\\/g, '/');
}

function summarizeReport(label, data) {
    if (!data) {
        return {
            label,
            suitesTotal: 0,
            suitesPassed: 0,
            suitesFailed: 0,
            testsTotal: 0,
            testsPassed: 0,
            testsFailed: 0,
            suites: [],
        };
    }

    const suites = (data.testResults || []).map((suite) => {
        const assertions = suite.assertionResults || [];
        const passed = assertions.filter((a) => a.status === 'passed').length;
        const failed = assertions.filter((a) => a.status === 'failed').length;
        return {
            name: toRelativeSuiteName(suite.name),
            status: suite.status === 'passed' ? 'PASS' : 'FAIL',
            passed,
            failed,
            total: assertions.length,
        };
    });

    return {
        label,
        suitesTotal: suites.length,
        suitesPassed: suites.filter((s) => s.status === 'PASS').length,
        suitesFailed: suites.filter((s) => s.status === 'FAIL').length,
        testsTotal: data.numTotalTests ?? 0,
        testsPassed: data.numPassedTests ?? 0,
        testsFailed: data.numFailedTests ?? 0,
        suites,
    };
}

function renderSuiteSection(summary) {
    const lines = [
        `### ${summary.label}`,
        '',
        '| Suite | Status | Passed | Failed | Total |',
        '| --- | --- | ---: | ---: | ---: |',
    ];

    if (summary.suites.length === 0) {
        lines.push('| _No test results found_ | - | 0 | 0 | 0 |');
    } else {
        for (const suite of summary.suites) {
            lines.push(
                `| \`${suite.name}\` | ${suite.status} | ${suite.passed} | ${suite.failed} | ${suite.total} |`,
            );
        }
    }

    lines.push('');
    return lines.join('\n');
}

function main() {
    fs.mkdirSync(reportsDir, { recursive: true });

    const apiSummary = summarizeReport('Backend (`apps/api` — Jest + Supertest)', readJsonIfExists(apiResultsPath));
    const webSummary = summarizeReport('Frontend (`apps/web` — Vitest + RTL)', readJsonIfExists(webResultsPath));

    const totalSuites = apiSummary.suitesTotal + webSummary.suitesTotal;
    const totalPassedSuites = apiSummary.suitesPassed + webSummary.suitesPassed;
    const totalFailedSuites = apiSummary.suitesFailed + webSummary.suitesFailed;
    const totalTests = apiSummary.testsTotal + webSummary.testsTotal;
    const totalPassedTests = apiSummary.testsPassed + webSummary.testsPassed;
    const totalFailedTests = apiSummary.testsFailed + webSummary.testsFailed;

    const markdown = [
        '# EventBook — Test Execution Report',
        '',
        `Generated at: \`${new Date().toISOString()}\``,
        '',
        '## Summary',
        '',
        '| Application | Suites (Pass / Total) | Tests (Pass / Total) | Failed |',
        '| --- | ---: | ---: | ---: |',
        `| Backend (\`apps/api\`) | ${apiSummary.suitesPassed} / ${apiSummary.suitesTotal} | ${apiSummary.testsPassed} / ${apiSummary.testsTotal} | ${apiSummary.testsFailed} |`,
        `| Frontend (\`apps/web\`) | ${webSummary.suitesPassed} / ${webSummary.suitesTotal} | ${webSummary.testsPassed} / ${webSummary.testsTotal} | ${webSummary.testsFailed} |`,
        `| **Total** | **${totalPassedSuites} / ${totalSuites}** | **${totalPassedTests} / ${totalTests}** | **${totalFailedTests}** |`,
        '',
        '## Suite Details',
        '',
        renderSuiteSection(apiSummary),
        renderSuiteSection(webSummary),
    ].join('\n');

    fs.writeFileSync(outputPath, markdown, 'utf8');
    console.log(`Test report generated at ${toRelativeSuiteName(outputPath)}`);
}

main();
