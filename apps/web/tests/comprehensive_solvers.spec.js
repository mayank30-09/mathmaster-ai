import { test, expect } from '@playwright/test';

test.describe('MathMaster AI - Complete Solver Suite E2E Tests', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const tabInput = page.locator('#tabMathText');
    if (await tabInput.isVisible()) {
      await tabInput.click({ force: true });
    }
  });

  test('Page loads correctly with full multi-agent layout', async ({ page }) => {
    await expect(page).toHaveTitle(/MathMaster AI/);
    await expect(page.locator('#navbarContainer')).toBeVisible();
    await expect(page.locator('#mathInput')).toBeVisible();
    await expect(page.locator('#btnSolve')).toBeVisible();
    await expect(page.locator('#graphCanvas')).toBeVisible();
  });

  // ----------------------------------------------------
  // 1. LINEAR EQUATION SOLVER
  // ----------------------------------------------------
  test('Linear Solver: Single-Variable (3x - 6 = 9)', async ({ page }) => {
    const input = page.locator('#mathInput');
    await input.fill('3x - 6 = 9');
    await page.locator('#btnSolve').click({ force: true });

    await expect(page.locator('#solutionContainer')).toContainText('LINEAR');
    await expect(page.locator('#solutionContainer')).toContainText('5');
    await expect(page.locator('.verification-tag')).toContainText('Verified 100%');
  });

  test('Linear Solver: 2-Variable Slope-Intercept Isolate (2x + 3y = 12)', async ({ page }) => {
    const input = page.locator('#mathInput');
    await input.fill('2x + 3y = 12');
    await page.locator('#btnSolve').click({ force: true });

    await expect(page.locator('#solutionContainer')).toContainText('LINEAR');
    await expect(page.locator('#solutionContainer')).toContainText('y');
  });

  test('Linear Solver: 2D Simultaneous System (x + y = 4; x - y = 2)', async ({ page }) => {
    const input = page.locator('#mathInput');
    await input.fill('x + y = 4; x - y = 2');
    await page.locator('#btnSolve').click({ force: true });

    await expect(page.locator('#solutionContainer')).toContainText('SYSTEM_2D');
    await expect(page.locator('#solutionContainer')).toContainText('3');
    await expect(page.locator('#solutionContainer')).toContainText('1');
  });

  // ----------------------------------------------------
  // 2. QUADRATIC EQUATION SOLVER
  // ----------------------------------------------------
  test('Quadratic Solver: Distinct Real Roots (x^2 - 5x + 6 = 0)', async ({ page }) => {
    const input = page.locator('#mathInput');
    await input.fill('x^2 - 5x + 6 = 0');
    await page.locator('#btnSolve').click({ force: true });

    await expect(page.locator('#solutionContainer')).toContainText('QUADRATIC');
    await expect(page.locator('#solutionContainer')).toContainText('3');
    await expect(page.locator('#solutionContainer')).toContainText('2');
  });

  test('Quadratic Solver: Repeated Real Root (x^2 - 4x + 4 = 0)', async ({ page }) => {
    const input = page.locator('#mathInput');
    await input.fill('x^2 - 4x + 4 = 0');
    await page.locator('#btnSolve').click({ force: true });

    await expect(page.locator('#solutionContainer')).toContainText('QUADRATIC');
    await expect(page.locator('#solutionContainer')).toContainText('2');
  });

  test('Quadratic Solver: Complex Roots (x^2 + 9 = 0)', async ({ page }) => {
    const input = page.locator('#mathInput');
    await input.fill('x^2 + 9 = 0');
    await page.locator('#btnSolve').click({ force: true });

    await expect(page.locator('#solutionContainer')).toContainText('QUADRATIC');
    await expect(page.locator('#solutionContainer')).toContainText('3i');
  });

  // ----------------------------------------------------
  // 3. DERIVATIVE SOLVER (1st & Higher Order + Rules)
  // ----------------------------------------------------
  test('Derivative Solver: Power Rule (d/dx (x^5))', async ({ page }) => {
    const input = page.locator('#mathInput');
    await input.fill('d/dx (x^5)');
    await page.locator('#btnSolve').click({ force: true });

    await expect(page.locator('#solutionContainer')).toContainText('DERIVATIVE');
    await expect(page.locator('#solutionContainer')).toContainText('5');
    await expect(page.locator('#solutionContainer')).toContainText('x');
  });

  test('Derivative Solver: Product Rule (d/dx (sin(x) * e^x))', async ({ page }) => {
    const input = page.locator('#mathInput');
    await input.fill('d/dx (sin(x) * e^x)');
    await page.locator('#btnSolve').click({ force: true });

    await expect(page.locator('#solutionContainer')).toContainText('DERIVATIVE');
    await expect(page.locator('#solutionContainer')).toContainText('e');
  });

  test('Derivative Solver: Chain Rule (d/dx (ln(x^2 + 1)))', async ({ page }) => {
    const input = page.locator('#mathInput');
    await input.fill('d/dx (ln(x^2 + 1))');
    await page.locator('#btnSolve').click({ force: true });

    await expect(page.locator('#solutionContainer')).toContainText('DERIVATIVE');
    await expect(page.locator('#solutionContainer')).toContainText('x');
  });

  test('Derivative Solver: Higher-Order Second Derivative (d^2/dx^2 (x^4))', async ({ page }) => {
    const input = page.locator('#mathInput');
    await input.fill('d^2/dx^2 (x^4)');
    await page.locator('#btnSolve').click({ force: true });

    await expect(page.locator('#solutionContainer')).toContainText('DERIVATIVE');
    await expect(page.locator('#solutionContainer')).toContainText('12');
  });

  // ----------------------------------------------------
  // 4. POLYNOMIAL EQUATION SOLVER
  // ----------------------------------------------------
  test('Polynomial Solver: Cubic Polynomial (x^3 - 6x^2 + 11x - 6 = 0)', async ({ page }) => {
    const input = page.locator('#mathInput');
    await input.fill('x^3 - 6x^2 + 11x - 6 = 0');
    await page.locator('#btnSolve').click({ force: true });

    await expect(page.locator('#solutionContainer')).toContainText('POLYNOMIAL');
    await expect(page.locator('#solutionContainer')).toContainText('1');
    await expect(page.locator('#solutionContainer')).toContainText('2');
    await expect(page.locator('#solutionContainer')).toContainText('3');
  });

  test('Polynomial Solver: Quartic Polynomial (x^4 - 5x^2 + 4 = 0)', async ({ page }) => {
    const input = page.locator('#mathInput');
    await input.fill('x^4 - 5x^2 + 4 = 0');
    await page.locator('#btnSolve').click({ force: true });

    await expect(page.locator('#solutionContainer')).toContainText('POLYNOMIAL');
    await expect(page.locator('#solutionContainer')).toContainText('1');
    await expect(page.locator('#solutionContainer')).toContainText('2');
  });

  // ----------------------------------------------------
  // 5. DEFINITE INTEGRAL SOLVER (NO +C)
  // ----------------------------------------------------
  test('Definite Integral: Polynomial (int 0 to 2 3x^2 dx)', async ({ page }) => {
    const input = page.locator('#mathInput');
    await input.fill('int 0 to 2 3x^2 dx');
    await page.locator('#btnSolve').click({ force: true });

    await expect(page.locator('#solutionContainer')).toContainText('DEFINITE_INTEGRAL');
    await expect(page.locator('#solutionContainer')).toContainText('8');
    await expect(page.locator('#solutionContainer')).not.toContainText('+ C');
  });

  test('Definite Integral: Exponential (\\int_0^1 e^x dx)', async ({ page }) => {
    const input = page.locator('#mathInput');
    await input.fill('\\int_0^1 e^x dx');
    await page.locator('#btnSolve').click({ force: true });

    await expect(page.locator('#solutionContainer')).toContainText('DEFINITE_INTEGRAL');
    await expect(page.locator('#solutionContainer')).toContainText('1.7183');
    await expect(page.locator('#solutionContainer')).not.toContainText('+ C');
  });

  // ----------------------------------------------------
  // 6. IMPLICIT DIFFERENTIATION SOLVER
  // ----------------------------------------------------
  test('Implicit Diff: Circle Equation (x^2 + y^2 = 25)', async ({ page }) => {
    const input = page.locator('#mathInput');
    await input.fill('x^2 + y^2 = 25');
    await page.locator('#btnSolve').click({ force: true });

    await expect(page.locator('#solutionContainer')).toContainText('IMPLICIT_DIFF');
    await expect(page.locator('#solutionContainer')).toContainText('dy');
    await expect(page.locator('#solutionContainer')).toContainText('dx');
  });

  test('Implicit Diff: Product Term (x^2 + 2xy + y^2 = 1)', async ({ page }) => {
    const input = page.locator('#mathInput');
    await input.fill('x^2 + 2xy + y^2 = 1');
    await page.locator('#btnSolve').click({ force: true });

    await expect(page.locator('#solutionContainer')).toContainText('IMPLICIT_DIFF');
    await expect(page.locator('#solutionContainer')).toContainText('-1');
  });

  // ----------------------------------------------------
  // 7. TRIGONOMETRY SOLVER
  // ----------------------------------------------------
  test('Trigonometry: Standard Degrees (sin(30°), cos(60°), tan(45°))', async ({ page }) => {
    const input = page.locator('#mathInput');
    
    await input.fill('sin(30°)');
    await page.locator('#btnSolve').click({ force: true });
    await expect(page.locator('#solutionContainer')).toContainText('0.5');

    await input.fill('cos(60°)');
    await page.locator('#btnSolve').click({ force: true });
    await expect(page.locator('#solutionContainer')).toContainText('0.5');

    await input.fill('tan(45°)');
    await page.locator('#btnSolve').click({ force: true });
    await expect(page.locator('#solutionContainer')).toContainText('1');
  });

  test('Trigonometry: Inverse Function (asin(0.5))', async ({ page }) => {
    const input = page.locator('#mathInput');
    await input.fill('asin(0.5)');
    await page.locator('#btnSolve').click({ force: true });

    await expect(page.locator('#solutionContainer')).toContainText('TRIGONOMETRY');
    await expect(page.locator('#solutionContainer')).toContainText('30');
  });

  // ----------------------------------------------------
  // 8. LOGARITHMIC EQUATION SOLVER
  // ----------------------------------------------------
  test('Logarithmic Solver: Base 10 Equation (log10(x) = 3)', async ({ page }) => {
    const input = page.locator('#mathInput');
    await input.fill('log10(x) = 3');
    await page.locator('#btnSolve').click({ force: true });

    await expect(page.locator('#solutionContainer')).toContainText('LOGARITHMIC');
    await expect(page.locator('#solutionContainer')).toContainText('1000');
  });

  test('Logarithmic Solver: Base 2 Equation (log2(x+3) = 4)', async ({ page }) => {
    const input = page.locator('#mathInput');
    await input.fill('log2(x+3) = 4');
    await page.locator('#btnSolve').click({ force: true });

    await expect(page.locator('#solutionContainer')).toContainText('LOGARITHMIC');
    await expect(page.locator('#solutionContainer')).toContainText('13');
  });

  test('Logarithmic Solver: Natural Log Expression (ln(e^3))', async ({ page }) => {
    const input = page.locator('#mathInput');
    await input.fill('ln(e^3)');
    await page.locator('#btnSolve').click({ force: true });

    await expect(page.locator('#solutionContainer')).toContainText('LOGARITHMIC');
    await expect(page.locator('#solutionContainer')).toContainText('3');
  });

  // ----------------------------------------------------
  // 9. MATRIX SOLVER & MATRIX BUILDER UI
  // ----------------------------------------------------
  test('Matrix Solver: Operations & Dimension Validation', async ({ page }) => {
    const input = page.locator('#mathInput');
    
    // Determinant
    await input.fill('det([1, 2, 3; 0, 4, 5; 1, 0, 6])');
    await page.locator('#btnSolve').click({ force: true });
    await expect(page.locator('#solutionContainer')).toContainText('22');

    // Addition
    await input.fill('[1, 2; 3, 4] + [5, 6; 7, 8]');
    await page.locator('#btnSolve').click({ force: true });
    await expect(page.locator('#solutionContainer')).toContainText('A + B');

    // Multiplication
    await input.fill('[1, 2, 3; 4, 5, 6] * [7, 8; 9, 1; 2, 3]');
    await page.locator('#btnSolve').click({ force: true });
    await expect(page.locator('#solutionContainer')).toContainText('31');

    // Dimension mismatch
    await input.fill('[1, 2; 3, 4] + [1, 2, 3; 4, 5, 6]');
    await page.locator('#btnSolve').click({ force: true });
    await expect(page.locator('#solutionContainer')).toContainText('Dimension Mismatch Error');
  });

  test('UI Controls: Matrix Builder Tab and Input Flow', async ({ page }) => {
    await page.locator('#tabMatrixBuilder').click({ force: true });
    await expect(page.locator('#matrixInputSection')).toBeVisible();

    await page.locator('#matrixOpSelect').selectOption('add');
    await expect(page.locator('#matrixBBlock')).toBeVisible();

    await page.locator('#btnSolveMatrix').click({ force: true });
    await expect(page.locator('#solutionContainer')).toContainText('MATRIX');
    await page.locator('#tabMathText').click({ force: true });
  });

  test('UI Controls: Theme Toggle & Toast Notification', async ({ page }) => {
    const themeBtn = page.locator('#btnThemeToggle');
    await themeBtn.click({ force: true });
    await expect(page.locator('body')).toHaveClass(/light-theme/);
    await expect(page.locator('.toast')).toBeVisible();
  });

  test('2D Grapher: Zoom Controls and Mouse Drag Pan', async ({ page }) => {
    await page.locator('#domainBtn_QUADRATIC').click({ force: true });
    const canvas = page.locator('#graphCanvas');
    await expect(canvas).toBeVisible();

    await page.locator('#btnZoomIn').click({ force: true });
    await page.locator('#btnZoomOut').click({ force: true });
    await page.locator('#btnResetView').click({ force: true });
  });

  test('History: Storing and Clearing Solutions', async ({ page }) => {
    const input = page.locator('#mathInput');
    await input.fill('2x + 8 = 20');
    await page.locator('#btnSolve').click({ force: true });

    await expect(page.locator('#historyList')).toContainText('2x + 8 = 20');

    const clearBtn = page.locator('#btnClearHistory').first();
    await clearBtn.click({ force: true });
    await expect(page.locator('#historyList')).toContainText('No history yet');
  });

  // ----------------------------------------------------
  // 10. CONTEXT-AWARE DYNAMIC UI TESTS
  // ----------------------------------------------------
  test('Context-Aware UI: Domain Switching Dynamically Reconfigures Keyboard & Indicators', async ({ page }) => {
    // 1. Switch to Integral Domain
    const intPill = page.locator('#domainBtn_INTEGRAL');
    await intPill.click({ force: true });
    await expect(page.locator('#activeDomainBadge')).toContainText('Integrals');
    await expect(page.locator('#mathVirtualKeyboard')).toContainText('∫');
    await expect(page.locator('#mathVirtualKeyboard')).toContainText('dx');
    await expect(page.locator('#domainContextControls')).toContainText('Quick Templates');

    // 2. Switch to Trigonometry Domain
    const trigPill = page.locator('#domainBtn_TRIGONOMETRY');
    await trigPill.click({ force: true });
    await expect(page.locator('#activeDomainBadge')).toContainText('Trigonometry');
    await expect(page.locator('#mathVirtualKeyboard')).toContainText('sin');
    await expect(page.locator('#mathVirtualKeyboard')).toContainText('cos');
    await expect(page.locator('#domainContextControls')).toContainText('Angle Unit');

    // 3. Switch to Logarithmic Domain
    const logPill = page.locator('#domainBtn_LOGARITHMIC');
    await logPill.click({ force: true });
    await expect(page.locator('#activeDomainBadge')).toContainText('Logarithms');
    await expect(page.locator('#mathVirtualKeyboard')).toContainText('log₁₀');
    await expect(page.locator('#mathVirtualKeyboard')).toContainText('ln');

    // 4. Switch to Matrix Domain
    const matPill = page.locator('#domainBtn_MATRIX');
    await matPill.click({ force: true });
    await expect(page.locator('#activeDomainBadge')).toContainText('Matrix');
    await expect(page.locator('#matrixDashboard')).toBeVisible();
  });

  test('Context-Aware UI: Typing in Input Automatically Updates Domain and Keypad', async ({ page }) => {
    const input = page.locator('#mathInput');
    
    // Type a derivative
    await input.fill('d/dx (x^4 + 2x)');
    await expect(page.locator('#activeDomainBadge')).toContainText('Derivatives');
    await expect(page.locator('#mathVirtualKeyboard')).toContainText('d/dx');

    // Type a matrix
    await input.fill('[1, 2; 3, 4]');
    await expect(page.locator('#activeDomainBadge')).toContainText('Matrix');
  });

  test('Context-Aware UI: Clicking Virtual Keyboard Appends Value to Input', async ({ page }) => {
    const input = page.locator('#mathInput');
    await page.locator('#domainBtn_QUADRATIC').click({ force: true });
    await input.fill('');
    
    // Click 'x' button
    const xBtn = page.locator('#mathVirtualKeyboard .kb-btn[data-val="x"]').first();
    await xBtn.click({ force: true });
    await expect(input).toHaveValue('x');
  });

});
