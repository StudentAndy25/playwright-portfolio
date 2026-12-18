import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { LoginPage } from '../pages/saucedemo';

// Automated accessibility scan (WCAG 2 A/AA) with axe-core.
// The full result is attached to the HTML report; the test fails on critical problems.
for (const where of ['login page', 'product list']) {
  test(`no critical accessibility problems on the ${where}`, async ({ page }, testInfo) => {
    const login = new LoginPage(page);
    await login.open();
    if (where === 'product list') await login.login('standard_user');

    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    await testInfo.attach('axe-results', { body: JSON.stringify(results.violations, null, 2), contentType: 'application/json' });

    for (const v of results.violations) console.log(`${v.impact}: ${v.id} (${v.nodes.length} elements)`);
    const critical = results.violations.filter((v) => v.impact === 'critical');
    expect(critical.map((v) => v.id)).toEqual([]);
  });
}
