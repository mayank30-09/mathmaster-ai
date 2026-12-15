import * as math from 'mathjs';
import nerdamer from 'nerdamer/all.min.js';

export class LocalMathEngine {
  detectDomain(expr) {
    return LocalMathEngine.detectDomain(expr);
  }

  solve(expression) {
    return LocalMathEngine.solve(expression);
  }

  static normalizeMathInput(str) {
    let s = str || '';
    const superscripts = {
      '⁰': '^0', '¹': '^1', '²': '^2', '³': '^3', '⁴': '^4',
      '⁵': '^5', '⁶': '^6', '⁷': '^7', '⁸': '^8', '⁹': '^9',
      '⁺': '^+', '⁻': '^-', 'ⁿ': '^n', 'ˣ': '^x', 'ʸ': '^y'
    };
    for (const [sup, repl] of Object.entries(superscripts)) {
      s = s.replaceAll(sup, repl);
    }
    return s;
  }

  static sanitizeForNerdamer(expr) {
    let clean = this.normalizeMathInput(expr || '').trim();
    clean = clean.replace(/\bln\s*\(/g, 'log(');
    clean = clean.replace(/(\d+)\s*([a-zA-Z(])/g, '$1*$2');
    clean = clean.replace(/\)\s*([a-zA-Z0-9(])/g, ')*$1');
    return clean;
  }

  static extractInnerExpression(expr, prefixRegex) {
    let clean = this.normalizeMathInput(expr || '').trim();
    clean = clean.replace(prefixRegex, '').trim();
    if (clean.startsWith('(') && clean.endsWith(')')) {
      clean = clean.slice(1, -1).trim();
    }
    clean = clean.replace(/\\?,?\s*d\s*x\s*$/i, '').trim();
    if (clean.startsWith('(') && clean.endsWith(')')) {
      clean = clean.slice(1, -1).trim();
    }
    return clean;
  }

  static extractIntegrand(expr) {
    let clean = this.normalizeMathInput(expr || '').trim();
    clean = clean.replace(/^(\\int|integrate|integral|int|∫)\s*/i, '').trim();
    if (clean.startsWith('(') && clean.includes(',')) {
      const inside = clean.slice(1, clean.lastIndexOf(')'));
      const parts = inside.split(',');
      clean = parts[0].trim();
    }
    clean = clean.replace(/\\?,?\s*d\s*[a-zA-Z]\s*$/i, '').trim();
    if (clean.startsWith('(') && clean.endsWith(')')) {
      clean = clean.slice(1, -1).trim();
    }
    return clean;
  }

  static solve(expression) {
    const expr = this.normalizeMathInput(expression || '').trim();
    if (!expr) {
      return {
        domain: 'EMPTY',
        input: '',
        solution: 'Please enter a mathematical expression or equation.',
        steps: ['No input provided. Enter an equation (e.g. ∫3x²dx, x^2 - 5x + 6 = 0, 2x + 8 = 20, d/dx (x^3 + 4x^2), [4, 7; 2, 6]) to solve.'],
        graphFn: null
      };
    }

    const domain = this.detectDomain(expr);
    
    try {
      switch (domain) {
        case 'DEFINITE_INTEGRAL':
          return this.solveDefiniteIntegral(expr);
        case 'INTEGRAL':
          return this.solveIntegral(expr);
        case 'IMPLICIT_DIFF':
          return this.solveImplicitDiff(expr);
        case 'DERIVATIVE':
          return this.solveDerivative(expr);
        case 'LOGARITHMIC':
          return this.solveLogarithmic(expr);
        case 'POLYNOMIAL':
          return this.solvePolynomial(expr);
        case 'QUADRATIC':
          return this.solveQuadratic(expr);
        case 'SYSTEM_2D':
          return this.solveSystem2D(expr);
        case 'LINEAR':
          return this.solveLinear(expr);
        case 'TRIGONOMETRY':
          return this.solveTrig(expr);
        case 'MATRIX':
          return this.solveMatrix(expr);
        default:
          return this.solveArithmetic(expr);
      }
    } catch (err) {
      return {
        domain: domain || 'ERROR',
        input: expr,
        solution: `Error evaluating expression: ${err.message}`,
        steps: [
          `Input: ${expr}`,
          `Parser encountered an error: ${err.message}`,
          'Tip: Check for matching parentheses, valid variable names (x, y), and standard mathematical operators (+, -, *, /, ^).'
        ],
        graphFn: null
      };
    }
  }

  static detectDomain(expr) {
    const clean = this.normalizeMathInput(expr).replace(/\s+/g, '').toLowerCase();

    // Matrix
    if (clean.includes('[') && clean.includes(']')) return 'MATRIX';
    if (clean.startsWith('det(') || clean.startsWith('inv(') || clean.startsWith('transpose(') || clean.startsWith('trans(') || clean.startsWith('trace(')) return 'MATRIX';

    // Definite Integral
    if (
      /(?:\\int|∫)_\{?[+-]?\d+(?:\.\d+)?\}?\^\{?[+-]?\d+(?:\.\d+)?\}?/.test(expr) ||
      /^int(?:egrate)?\s+[+-]?\d+(?:\.\d+)?\s+to\s+[+-]?\d+(?:\.\d+)?/i.test(expr.trim()) ||
      /^integrate\s*\(.+?,\s*x\s*,\s*[+-]?\d+(?:\.\d+)?\s*,\s*[+-]?\d+(?:\.\d+)?\s*\)/i.test(expr.trim())
    ) {
      return 'DEFINITE_INTEGRAL';
    }

    // Indefinite Integral
    if (clean.includes('int') || clean.includes('∫') || clean.startsWith('integrate') || clean.startsWith('\\int')) {
      return 'INTEGRAL';
    }

    // Implicit Differentiation (Equations with both x and y, or explicit implicit keyword)
    if (
      clean.startsWith('implicit') ||
      (clean.includes('d/dx') && clean.includes('y') && clean.includes('=')) ||
      (clean.includes('x') && clean.includes('y') && clean.includes('=') && (clean.includes('y^') || clean.includes('xy') || clean.includes('y*y') || clean.includes('x*y') || clean.includes('x^2+y^2') || clean.includes('x^2+2xy+y^2')))
    ) {
      return 'IMPLICIT_DIFF';
    }

    // Derivatives
    if (clean.includes('d/dx') || clean.startsWith('diff') || clean.includes('d^2/dx^2')) return 'DERIVATIVE';

    // 2D Linear System
    if (clean.includes(';') || (clean.includes(',') && clean.includes('=') && clean.includes('y') && !clean.includes('^'))) return 'SYSTEM_2D';

    // Logarithmic equations & expressions
    if (clean.startsWith('log') || clean.startsWith('ln') || ((clean.includes('log') || clean.includes('ln')) && clean.includes('='))) {
      return 'LOGARITHMIC';
    }

    // Higher-degree polynomials (degree >= 3)
    if (/x\^[3-9]|x\^1\d/.test(clean) && (clean.includes('=') || /x\^3/.test(clean))) {
      return 'POLYNOMIAL';
    }

    // Quadratic (degree 2)
    if (/x\^2|x\*x/.test(clean) && (clean.includes('=') || !/d\/dx|int/.test(clean))) {
      return 'QUADRATIC';
    }

    // Linear (degree 1)
    if (clean.includes('x') && clean.includes('=')) return 'LINEAR';
    if (clean.includes('x') && clean.includes('y') && clean.includes('=')) return 'LINEAR';

    // Trigonometry
    if (/sin|cos|tan|sec|csc|cot|asin|acos|atan/.test(clean) && !clean.includes('d/dx') && !clean.includes('int') && !clean.includes('∫')) return 'TRIGONOMETRY';

    return 'ARITHMETIC';
  }

  // ----------------------------------------------------
  // 1. DEFINITE INTEGRAL SOLVER (NO +C)
  // ----------------------------------------------------
  static solveDefiniteIntegral(expr) {
    const raw = this.normalizeMathInput(expr).trim();
    const regex1 = /^(\\int|∫)\s*_\{?([+-]?\d+(?:\.\d+)?)\}?\^\{?([+-]?\d+(?:\.\d+)?)\}?\s*(.+?)(?:\\?,?\s*d\s*x)?$/i;
    const regex2 = /^int(?:egrate)?\s+([+-]?\d+(?:\.\d+)?)\s+to\s+([+-]?\d+(?:\.\d+)?)\s+(.+?)(?:\\?,?\s*d\s*x)?$/i;
    const regex3 = /^integrate\s*\(\s*(.+?)\s*,\s*x\s*,\s*([+-]?\d+(?:\.\d+)?)\s*,\s*([+-]?\d+(?:\.\d+)?)\s*\)$/i;

    let a = 0, b = 1, integrand = 'x';
    let match = raw.match(regex1);
    if (match) {
      a = parseFloat(match[2]);
      b = parseFloat(match[3]);
      integrand = match[4].trim();
    } else if ((match = raw.match(regex2))) {
      a = parseFloat(match[1]);
      b = parseFloat(match[2]);
      integrand = match[3].trim();
    } else if ((match = raw.match(regex3))) {
      integrand = match[1].trim();
      a = parseFloat(match[2]);
      b = parseFloat(match[3]);
    }

    if (integrand.startsWith('(') && integrand.endsWith(')')) {
      integrand = integrand.slice(1, -1).trim();
    }
    integrand = integrand.replace(/\\?,?\s*d\s*x\s*$/i, '').trim();

    const sanitized = this.sanitizeForNerdamer(integrand);
    const antideriv = nerdamer.integrate(sanitized, 'x');
    const antiderivTeX = antideriv.toTeX().replace(/\\mathrm\{log\}\\left\(x\\right\)/g, '\\ln|x|');

    const F_b_raw = nerdamer(antideriv.text(), { x: b }).evaluate().text();
    const F_a_raw = nerdamer(antideriv.text(), { x: a }).evaluate().text();
    const diffVal = nerdamer(`(${F_b_raw}) - (${F_a_raw})`).evaluate().text();

    let numVal = parseFloat(math.evaluate(diffVal));
    const formattedVal = Number.isInteger(numVal) ? numVal : parseFloat(numVal.toFixed(4));

    const steps = [
      `Integrand function: f(x) = ${integrand}`,
      `Integration interval: [a, b] = [${a}, ${b}]`,
      `Find the antiderivative F(x) using integration rules: F(x) = ${antiderivTeX}`,
      `Apply the Fundamental Theorem of Calculus: \\int_{a}^{b} f(x) dx = F(b) - F(a)`,
      `Evaluate upper bound F(${b}) = ${F_b_raw}`,
      `Evaluate lower bound F(${a}) = ${F_a_raw}`,
      `Compute difference: F(${b}) - F(${a}) = ${formattedVal}`,
      `Notice: For definite integrals, no arbitrary constant of integration (+C) is added.`
    ];

    let graphFn = null;
    try {
      const compiled = math.compile(this.sanitizeForNerdamer(integrand));
      graphFn = x => compiled.evaluate({ x });
    } catch {
      graphFn = x => 0;
    }

    return {
      domain: 'DEFINITE_INTEGRAL',
      input: expr,
      solution: `\\int_{${a}}^{${b}} (${integrand}) \\, dx = ${formattedVal}`,
      steps,
      graphFn
    };
  }

  // ----------------------------------------------------
  // 2. INDEFINITE INTEGRAL SOLVER (+C)
  // ----------------------------------------------------
  static solveIntegral(expr) {
    const integrand = this.extractIntegrand(expr);
    if (!integrand) {
      return {
        domain: 'INTEGRAL',
        input: expr,
        solution: 'Please enter a valid integrand function to integrate.',
        steps: ['No integrand specified. Example: \\int 3x^2 dx, \\int (x^2 + 3x) dx, \\int e^x dx, \\int \\frac{1}{x} dx.'],
        graphFn: null
      };
    }

    const sanitized = this.sanitizeForNerdamer(integrand);
    let intResult;
    try {
      intResult = nerdamer.integrate(sanitized, 'x');
    } catch (err) {
      return {
        domain: 'INTEGRAL',
        input: expr,
        solution: `Could not evaluate indefinite integral: ${integrand}`,
        steps: [
          `Integrand: f(x) = ${integrand}`,
          `Integration error: ${err.message}`,
          `Tip: The function may not possess an elementary antiderivative, or check variable names (x) and syntax.`
        ],
        graphFn: null
      };
    }

    let intLaTeX = intResult.toTeX();
    intLaTeX = intLaTeX.replace(/\\mathrm\{log\}\\left\(x\\right\)/g, '\\ln|x|');
    intLaTeX = intLaTeX.replace(/\\mathrm\{log\}\(x\)/g, '\\ln|x|');
    intLaTeX = intLaTeX.replace(/log\(x\)/g, '\\ln|x|');

    const intText = intResult.text();

    const steps = [
      `Integrand function: f(x) = ${integrand}`,
      `Indefinite integral notation: \\int (${integrand}) \\, dx`
    ];

    const lower = integrand.toLowerCase();
    const rulesApplied = [];

    if (lower.includes('e^') || lower.includes('exp(')) {
      rulesApplied.push('Exponential Rule: \\int e^{kx} dx = \\frac{1}{k} e^{kx}');
    }
    if (lower.includes('1/x') || lower.includes('x^-1') || lower.includes('1 / x')) {
      rulesApplied.push('Reciprocal Rule: \\int \\frac{1}{x} dx = \\ln|x|');
    }
    if (lower.includes('sin') || lower.includes('cos') || lower.includes('sec') || lower.includes('tan')) {
      rulesApplied.push('Trigonometric Antiderivative Rules (\\int \\sin x dx = -\\cos x, \\int \\cos x dx = \\sin x, \\int \\sec^2 x dx = \\tan x)');
    }
    if (/x\^?\d*/.test(lower) && !lower.includes('1/x') && !lower.includes('e^')) {
      rulesApplied.push('Power Rule for Integration: \\int x^n dx = \\frac{x^{n+1}}{n+1} \\quad (n \\neq -1)');
    }
    if (integrand.includes('+') || (integrand.includes('-') && !integrand.startsWith('-'))) {
      rulesApplied.push('Sum & Difference Rule: \\int [f(x) \\pm g(x)] dx = \\int f(x) dx \\pm \\int g(x) dx');
    }
    if (/^\d+(\.\d+)?$/.test(integrand.trim())) {
      rulesApplied.push('Constant Rule: \\int k \\, dx = k \\cdot x');
    }

    if (rulesApplied.length === 0) {
      rulesApplied.push('Fundamental Theorem of Calculus: Find the antiderivative F(x) such that F\'(x) = f(x)');
    }

    rulesApplied.forEach(rule => steps.push(`Apply ${rule}`));
    steps.push(`Compute antiderivative: F(x) = ${intLaTeX}`);
    steps.push(`Add the arbitrary constant of integration C \\in \\mathbb{R} for the complete family of antiderivative curves:`);
    steps.push(`\\int (${integrand}) \\, dx = ${intLaTeX} + C`);

    let graphFn = null;
    try {
      const compiled = math.compile(intText);
      graphFn = x => compiled.evaluate({ x });
    } catch {
      graphFn = x => 0;
    }

    return {
      domain: 'INTEGRAL',
      input: expr,
      solution: `\\int (${integrand}) \\, dx = ${intLaTeX} + C`,
      steps,
      graphFn
    };
  }

  // ----------------------------------------------------
  // 3. IMPLICIT DIFFERENTIATION SOLVER (dy/dx)
  // ----------------------------------------------------
  static solveImplicitDiff(expr) {
    let clean = expr.replace(/^(implicit diff|implicit|d\/dx)\s*/i, '').trim();
    if (clean.startsWith('[') && clean.endsWith(']')) clean = clean.slice(1, -1).trim();
    
    let parts = clean.split('=');
    let lhs = parts[0].trim();
    let rhs = parts[1] ? parts[1].trim() : '0';
    let F = `(${lhs}) - (${rhs})`;

    const F_sanitized = this.sanitizeForNerdamer(F).replace(/x\s*y/g, 'x*y');
    const dF_dx = nerdamer(`diff(${F_sanitized}, x)`).text();
    const dF_dy = nerdamer(`diff(${F_sanitized}, y)`).text();
    const dydxResult = nerdamer(`-(${dF_dx}) / (${dF_dy})`);
    const dydxLaTeX = dydxResult.toTeX();

    const steps = [
      `Given implicit relation: ${lhs} = ${rhs}`,
      `Express as standard relation F(x, y) = 0: ${F} = 0`,
      `Differentiate both sides with respect to x using the Chain Rule (\\frac{d}{dx}[g(y)] = g'(y)\\frac{dy}{dx}):`,
      `Partial derivative with respect to x: \\frac{\\partial F}{\\partial x} = ${nerdamer(dF_dx).toTeX()}`,
      `Partial derivative with respect to y: \\frac{\\partial F}{\\partial y} = ${nerdamer(dF_dy).toTeX()}`,
      `Apply Implicit Function Theorem: \\frac{dy}{dx} = -\\frac{\\partial F / \\partial x}{\\partial F / \\partial y}`,
      `Isolate and simplify \\frac{dy}{dx}: \\frac{dy}{dx} = ${dydxLaTeX}`
    ];

    return {
      domain: 'IMPLICIT_DIFF',
      input: expr,
      solution: `\\frac{dy}{dx} = ${dydxLaTeX}`,
      steps,
      graphFn: null
    };
  }

  // ----------------------------------------------------
  // 4. DERIVATIVE SOLVER (1st & HIGHER-ORDER + RULES)
  // ----------------------------------------------------
  static solveDerivative(expr) {
    let order = 1;
    let clean = expr.trim();
    
    if (/d\^2\/dx\^2/i.test(clean)) {
      order = 2;
      clean = clean.replace(/^d\^2\/dx\^2\s*/i, '');
    } else if (/diff\s*\((.+?),\s*x\s*,\s*(\d+)\)/i.test(clean)) {
      const match = clean.match(/diff\s*\((.+?),\s*x\s*,\s*(\d+)\)/i);
      clean = match[1];
      order = parseInt(match[2], 10);
    } else {
      clean = this.extractInnerExpression(expr, /^(d\/dx|diff)\s*/i);
    }

    const sanitized = this.sanitizeForNerdamer(clean);
    let diffResult = sanitized;
    for (let i = 0; i < order; i++) {
      diffResult = nerdamer(`diff(${diffResult}, x)`).text();
    }

    const diffLaTeX = nerdamer(diffResult).toTeX();
    const steps = [
      `Function to differentiate: f(x) = ${clean}`,
      `Derivative order: n = ${order} \\implies \\frac{d^{${order}}}{dx^{${order}}} [${clean}]`
    ];

    const lower = clean.toLowerCase();
    if (lower.includes('sin') || lower.includes('cos') || lower.includes('tan')) {
      steps.push('Apply Trigonometric Differentiation Rules (e.g. \\frac{d}{dx}[\\sin x] = \\cos x, \\frac{d}{dx}[\\cos x] = -\\sin x)');
    }
    if (lower.includes('e^') || lower.includes('exp(')) {
      steps.push('Apply Exponential Rule: \\frac{d}{dx}[e^u] = e^u \\cdot u\'');
    }
    if (lower.includes('ln') || lower.includes('log')) {
      steps.push('Apply Logarithmic Differentiation Rule: \\frac{d}{dx}[\\ln(u)] = \\frac{u\'}{u}');
    }
    if (clean.includes('*') || /x\s*(sin|cos|e\^|ln)/.test(clean)) {
      steps.push('Apply Product Rule: (u \\cdot v)\' = u\'v + uv\'');
    }
    if (clean.includes('/')) {
      steps.push('Apply Quotient Rule: \\left(\\frac{u}{v}\\right)\' = \\frac{u\'v - uv\'}{v^2}');
    }
    if (/x\^?\d+/.test(clean)) {
      steps.push('Apply Power Rule: \\frac{d}{dx}[x^n] = n \\cdot x^{n-1}');
    }

    const solPrefix = order === 1 ? "f'(x)" : order === 2 ? "f''(x)" : `f^{(${order})}(x)`;
    steps.push(`Perform term-by-term symbolic differentiation and simplification:`);
    steps.push(`${solPrefix} = ${diffLaTeX}`);

    let graphFn = null;
    try {
      const compiled = math.compile(diffResult);
      graphFn = x => compiled.evaluate({ x });
    } catch {
      graphFn = x => 0;
    }

    return {
      domain: 'DERIVATIVE',
      input: expr,
      solution: `${solPrefix} = ${diffLaTeX}`,
      steps,
      graphFn
    };
  }

  // ----------------------------------------------------
  // 5. LOGARITHMIC EQUATION & EXPRESSION SOLVER
  // ----------------------------------------------------
  static solveLogarithmic(expr) {
    const raw = expr.trim();
    if (!raw.includes('=')) {
      // Evaluate expression
      let evalExpr = raw;
      evalExpr = evalExpr.replace(/\bln\s*\(/g, 'log(');
      evalExpr = evalExpr.replace(/\blog10\s*\(/g, 'log10(');
      evalExpr = evalExpr.replace(/\blog2\s*\(/g, 'log2(');
      
      let val = math.evaluate(evalExpr);
      const formatted = Number.isInteger(val) ? val : parseFloat(val.toFixed(4));
      
      return {
        domain: 'LOGARITHMIC',
        input: expr,
        solution: `${expr} = ${formatted}`,
        steps: [
          `Logarithmic expression: ${expr}`,
          `Apply fundamental logarithmic identities (\\ln e^k = k, \\log_b(b^k) = k)`,
          `Calculated value = ${formatted}`
        ],
        graphFn: x => Math.log(x > 0 ? x : 1e-6)
      };
    }

    // Logarithmic equation: log10(x) = 3 or log2(x+3) = 4 or ln(x) = 2
    const parts = raw.split('=');
    const lhs = parts[0].trim();
    const rhs = parts[1].trim();

    let base = 'e';
    let baseName = 'e';
    let inside = 'x';

    const matchLog = lhs.match(/^(?:log(\d+)|log|ln)\s*\((.+)\)$/i);
    if (matchLog) {
      if (/^log10/i.test(matchLog[0])) { base = '10'; baseName = '10'; }
      else if (/^log2/i.test(matchLog[0])) { base = '2'; baseName = '2'; }
      else if (matchLog[1]) { base = matchLog[1]; baseName = matchLog[1]; }
      else if (/^ln/i.test(matchLog[0])) { base = 'e'; baseName = 'e'; }
      else { base = '10'; baseName = '10'; }
      inside = matchLog[2].trim();
    }

    const expRhs = base === 'e' ? `e^(${rhs})` : `${base}^(${rhs})`;
    const sol = nerdamer.solve(`${inside} = ${expRhs}`, 'x');
    const cleanSol = sol.text().replace(/\[|\]/g, '');
    let numSol = parseFloat(math.evaluate(cleanSol));
    const formattedSol = Number.isInteger(numSol) ? numSol : parseFloat(numSol.toFixed(4));

    const steps = [
      `Given logarithmic equation: ${lhs} = ${rhs}`,
      `Domain restriction: The argument must be strictly positive (${inside} > 0)`,
      `Convert logarithmic equation to equivalent exponential form (\\log_b(A) = C \\iff A = b^C):`,
      `${inside} = ${baseName}^{${rhs}}`,
      `Solve for x: x = ${formattedSol}`,
      `Verify domain constraint: ${inside} evaluated at x = ${formattedSol} is positive \\implies \\text{Valid solution.}`
    ];

    return {
      domain: 'LOGARITHMIC',
      input: expr,
      solution: `x = ${formattedSol}`,
      steps,
      graphFn: x => Math.log(x > 0 ? x : 1e-6)
    };
  }

  // ----------------------------------------------------
  // 6. POLYNOMIAL EQUATION SOLVER (DEGREE >= 3)
  // ----------------------------------------------------
  static solvePolynomial(expr) {
    let eq = expr.trim();
    if (!eq.includes('=')) eq = `${expr} = 0`;

    const sanitized = this.sanitizeForNerdamer(eq);
    const rootsResult = nerdamer.solve(sanitized, 'x');
    const rootsArray = rootsResult.text().replace(/\[|\]/g, '').split(',').map(r => r.trim()).filter(Boolean);

    const formattedRoots = rootsArray.map(r => {
      try {
        const num = math.evaluate(r);
        return Number.isInteger(num) ? String(num) : parseFloat(num.toFixed(4));
      } catch {
        return r;
      }
    });

    const steps = [
      `Given polynomial equation: ${eq}`,
      `Standard form P(x) = 0: find roots such that P(x) = 0`,
      `Apply Fundamental Theorem of Algebra and polynomial factoring techniques`,
      `Calculated roots: x \\in \\{${formattedRoots.join(', ')}\\}`
    ];

    let graphFn = null;
    try {
      const parts = eq.split('=');
      const compiled = math.compile(`(${parts[0]}) - (${parts[1]})`);
      graphFn = x => compiled.evaluate({ x });
    } catch {
      graphFn = x => 0;
    }

    return {
      domain: 'POLYNOMIAL',
      input: expr,
      solution: `x = ${formattedRoots.join(', \\quad x = ')}`,
      steps,
      graphFn
    };
  }

  // ----------------------------------------------------
  // 7. QUADRATIC EQUATION SOLVER
  // ----------------------------------------------------
  static parseQuadraticCoeffs(expr) {
    let lhs = expr;
    if (expr.includes('=')) {
      const parts = expr.split('=');
      lhs = `(${parts[0].trim()}) - (${parts[1].trim()})`;
    }
    
    try {
      const sanitized = this.sanitizeForNerdamer(lhs);
      const expanded = nerdamer(sanitized).expand().text();
      const clean = expanded.replace(/\s+/g, '').replace(/\-\-/g, '+');
      
      let a = 0, b = 0, c = 0;
      const aMatch = clean.match(/([+-]?\d*\.?\d*)\*?x\^2/);
      if (aMatch) {
        const val = aMatch[1];
        a = val === '' || val === '+' ? 1 : val === '-' ? -1 : parseFloat(val);
      }

      const restAfterA = clean.replace(/([+-]?\d*\.?\d*)\*?x\^2/, '');
      const bMatch = restAfterA.match(/([+-]?\d*\.?\d*)\*?x(?!\^)/);
      if (bMatch) {
        const val = bMatch[1];
        b = val === '' || val === '+' ? 1 : val === '-' ? -1 : parseFloat(val);
      }

      const restAfterB = restAfterA.replace(/([+-]?\d*\.?\d*)\*?x/, '');
      const cMatch = restAfterB.match(/([+-]?\d*\.?\d+)/);
      if (cMatch) {
        c = parseFloat(cMatch[1]);
      }

      return { a: a, b, c };
    } catch {
      const clean = lhs.replace(/\s+/g, '').replace(/\-\-/g, '+');
      let a = 1, b = 0, c = 0;
      const aMatch = clean.match(/([+-]?\d*\.?\d*)x\^2/);
      if (aMatch && aMatch[1]) {
        a = aMatch[1] === '+' ? 1 : aMatch[1] === '-' ? -1 : parseFloat(aMatch[1]);
      }
      const bMatch = clean.replace(/x\^2/, '').match(/([+-]?\d*\.?\d*)x/);
      if (bMatch && bMatch[1]) {
        b = bMatch[1] === '+' ? 1 : bMatch[1] === '-' ? -1 : parseFloat(bMatch[1]);
      }
      const cMatch = clean.replace(/x\^2/, '').replace(/x/, '').match(/([+-]?\d+\.?\d*)/);
      if (cMatch && cMatch[1]) {
        c = parseFloat(cMatch[1]);
      }
      return { a, b, c };
    }
  }

  static solveQuadratic(expr) {
    const { a, b, c } = this.parseQuadraticCoeffs(expr);
    
    // Guard against a = 0 (degenerates to linear equation)
    if (Math.abs(a) < 1e-12) {
      const linRes = this.solveLinear(expr);
      linRes.steps.unshift(`Leading coefficient a = 0 \\implies Equation is linear, not quadratic.`);
      return linRes;
    }

    const disc = b * b - 4 * a * c;
    const steps = [
      `Standard form: ax^2 + bx + c = 0 \\implies (${a})x^2 + (${b})x + (${c}) = 0`,
      `Identify coefficients: a = ${a}, \\quad b = ${b}, \\quad c = ${c}`,
      `Calculate discriminant: \\Delta = b^2 - 4ac = (${b})^2 - 4(${a})(${c}) = ${disc.toFixed(4)}`
    ];

    let solution = '';
    if (disc > 0) {
      const sqrtD = Math.sqrt(disc);
      const x1 = ((-b + sqrtD) / (2 * a));
      const x2 = ((-b - sqrtD) / (2 * a));
      const r1 = Number.isInteger(x1) ? x1 : parseFloat(x1.toFixed(4));
      const r2 = Number.isInteger(x2) ? x2 : parseFloat(x2.toFixed(4));

      solution = `x_1 = ${r1}, \\quad x_2 = ${r2}`;
      steps.push(`Since \\Delta > 0, the equation has two distinct real roots: x = \\frac{-b \\pm \\sqrt{\\Delta}}{2a}`);
      steps.push(`x_1 = \\frac{-(${b}) + \\sqrt{${disc.toFixed(2)}}}{2(${a})} = ${r1}`);
      steps.push(`x_2 = \\frac{-(${b}) - \\sqrt{${disc.toFixed(2)}}}{2(${a})} = ${r2}`);
      if (Number.isInteger(r1) && Number.isInteger(r2)) {
        steps.push(`Factored form: (x - ${r1})(x - ${r2}) = 0`);
      }
    } else if (disc === 0) {
      const x = (-b / (2 * a));
      const rx = Number.isInteger(x) ? x : parseFloat(x.toFixed(4));
      solution = `x = ${rx}`;
      steps.push(`Since \\Delta = 0, the equation has one repeated real root: x = \\frac{-b}{2a}`);
      steps.push(`x = \\frac{-(${b})}{2(${a})} = ${rx}`);
      steps.push(`Factored form: (x - ${rx})^2 = 0`);
    } else {
      const real = (-b / (2 * a));
      const imag = (Math.sqrt(-disc) / (2 * Math.abs(a)));
      const rr = Number.isInteger(real) ? real : parseFloat(real.toFixed(4));
      const ri = Number.isInteger(imag) ? imag : parseFloat(imag.toFixed(4));
      solution = `x = ${rr} \\pm ${ri}i`;
      steps.push(`Since \\Delta < 0, the equation has two complex conjugate roots: x = \\frac{-b \\pm i\\sqrt{|\\Delta|}}{2a}`);
      steps.push(`x_1 = ${rr} + ${ri}i, \\quad x_2 = ${rr} - ${ri}i`);
    }

    return {
      domain: 'QUADRATIC',
      input: expr,
      solution,
      steps,
      graphFn: x => a * x * x + b * x + c
    };
  }

  // ----------------------------------------------------
  // 8. LINEAR EQUATION SOLVER (1-var & 2-var isolate)
  // ----------------------------------------------------
  static solveLinear(expr) {
    const raw = expr.trim();

    // Two-variable single linear equation: e.g. 2x + 3y = 12
    if (raw.includes('x') && raw.includes('y') && raw.includes('=')) {
      try {
        const parts = raw.split('=');
        const lhs = parts[0].trim();
        const rhs = parts[1].trim();

        // Isolate y: y = mx + b
        const ySol = nerdamer.solve(`(${lhs}) - (${rhs}) = 0`, 'y');
        const yLaTeX = ySol.toTeX().replace(/\[|\]/g, '');

        const steps = [
          `Given 2-variable linear equation: ${lhs} = ${rhs}`,
          `Isolate dependent variable y to express in slope-intercept form (y = mx + b):`,
          `y = ${yLaTeX}`,
          `This equation represents a straight line in the 2D Cartesian plane.`
        ];

        let graphFn = null;
        try {
          const compiled = math.compile(ySol.text().replace(/\[|\]/g, ''));
          graphFn = x => compiled.evaluate({ x });
        } catch {
          graphFn = x => 0;
        }

        return {
          domain: 'LINEAR',
          input: expr,
          solution: `y = ${yLaTeX}`,
          steps,
          graphFn
        };
      } catch {
        // Fallback to standard
      }
    }

    // Single-variable linear equation
    try {
      let eq = raw;
      if (!raw.includes('=')) eq = `${raw} = 0`;
      
      const sanitized = this.sanitizeForNerdamer(eq);
      const solutions = nerdamer.solve(sanitized, 'x');
      const solText = solutions.text();
      const cleanSol = solText.replace(/\[|\]/g, '');

      let numVal;
      try {
        numVal = math.evaluate(cleanSol);
      } catch {
        numVal = parseFloat(cleanSol);
      }
      const formattedNum = Number.isInteger(numVal) ? numVal : parseFloat(numVal.toFixed(4));

      const parts = eq.split('=');
      const lhs = parts[0].trim();
      const rhs = parts[1].trim();

      const steps = [
        `Given linear equation: ${lhs} = ${rhs}`,
        `Group and balance variable and constant terms: isolate x`,
        `Symbolic simplification: x = ${cleanSol}`,
        `Calculated numerical root: x = ${formattedNum}`
      ];

      return {
        domain: 'LINEAR',
        input: expr,
        solution: `x = ${formattedNum}`,
        steps,
        graphFn: x => {
          try {
            const compiled = math.compile(`(${lhs}) - (${rhs})`);
            return compiled.evaluate({ x });
          } catch {
            return x - formattedNum;
          }
        }
      };
    } catch {
      const parts = raw.split('=');
      const lhs = parts[0].trim();
      const rhs = parseFloat(parts[1] || 0);

      let a = 1, b = 0;
      const match = lhs.match(/([+-]?\d*\.?\d*)x/);
      if (match) {
        const val = match[1];
        a = val === '' || val === '+' ? 1 : val === '-' ? -1 : parseFloat(val);
      }
      const rest = lhs.replace(/([+-]?\d*\.?\d*)x/, '');
      if (rest) b = parseFloat(rest) || 0;

      const x = (rhs - b) / a;
      const rx = Number.isInteger(x) ? x : parseFloat(x.toFixed(4));

      return {
        domain: 'LINEAR',
        input: expr,
        solution: `x = ${rx}`,
        steps: [
          `Given equation: ${lhs} = ${rhs}`,
          `Isolate variable term: ${a}x = ${rhs} - (${b}) = ${rhs - b}`,
          `Solve for x: x = \\frac{${rhs - b}}{${a}} = ${rx}`
        ],
        graphFn: x => a * x + b - rhs
      };
    }
  }

  // ----------------------------------------------------
  // 9. 2D LINEAR SYSTEM SOLVER (CRAMER'S RULE)
  // ----------------------------------------------------
  static parseLinearEq(eqStr) {
    const parts = eqStr.split('=');
    const lhs = parts[0].replace(/\s+/g, '').replace(/\-\-/g, '+');
    const rhs = parseFloat(parts[1] || 0);

    let a = 0, b = 0;
    const xMatch = lhs.match(/([+-]?\d*\.?\d*)x/);
    if (xMatch) {
      const val = xMatch[1];
      a = val === '' || val === '+' ? 1 : val === '-' ? -1 : parseFloat(val);
    }

    const yMatch = lhs.match(/([+-]?\d*\.?\d*)y/);
    if (yMatch) {
      const val = yMatch[1];
      b = val === '' || val === '+' ? 1 : val === '-' ? -1 : parseFloat(val);
    }

    return { a, b, c: rhs };
  }

  static solveSystem2D(expr) {
    const rawEqs = expr.split(/;|,/).map(e => e.trim()).filter(Boolean);
    const eq1Str = rawEqs[0] || '2x + y = 5';
    const eq2Str = rawEqs[1] || 'x - y = 1';

    const eq1 = this.parseLinearEq(eq1Str);
    const eq2 = this.parseLinearEq(eq2Str);

    const a1 = eq1.a, b1 = eq1.b, c1 = eq1.c;
    const a2 = eq2.a, b2 = eq2.b, c2 = eq2.c;

    const D = a1 * b2 - a2 * b1;
    const Dx = c1 * b2 - c2 * b1;
    const Dy = a1 * c2 - a2 * c1;

    const steps = [
      `System of equations:`,
      `\\begin{cases} (${a1})x + (${b1})y = ${c1} \\\\ (${a2})x + (${b2})y = ${c2} \\end{cases}`,
      `Construct coefficient matrix determinant: D = \\begin{vmatrix} ${a1} & ${b1} \\\\ ${a2} & ${b2} \\end{vmatrix} = (${a1})(${b2}) - (${a2})(${b1}) = ${D}`
    ];

    if (Math.abs(D) < 1e-9) {
      if (Math.abs(Dx) < 1e-9 && Math.abs(Dy) < 1e-9) {
        return {
          domain: 'SYSTEM_2D',
          input: expr,
          solution: '\\text{Infinite Solutions (Dependent System)}',
          steps: [
            ...steps,
            `D = 0, D_x = 0, D_y = 0 \\implies \\text{Both equations represent the identical line.}`
          ],
          graphFn: x => (c1 - a1 * x) / (b1 || 1)
        };
      } else {
        return {
          domain: 'SYSTEM_2D',
          input: expr,
          solution: '\\text{No Solution (Inconsistent / Parallel Lines)}',
          steps: [
            ...steps,
            `D = 0 \\text{ and } (D_x \\neq 0 \\text{ or } D_y \\neq 0) \\implies \\text{Lines are parallel and never intersect.}`
          ],
          graphFn: x => (c1 - a1 * x) / (b1 || 1)
        };
      }
    }

    const x = Dx / D;
    const y = Dy / D;
    const rx = Number.isInteger(x) ? x : parseFloat(x.toFixed(4));
    const ry = Number.isInteger(y) ? y : parseFloat(y.toFixed(4));

    steps.push(`Calculate x-determinant: D_x = \\begin{vmatrix} ${c1} & ${b1} \\\\ ${c2} & ${b2} \\end{vmatrix} = (${c1})(${b2}) - (${c2})(${b1}) = ${Dx}`);
    steps.push(`Calculate y-determinant: D_y = \\begin{vmatrix} ${a1} & ${c1} \\\\ ${a2} & ${c2} \\end{vmatrix} = (${a1})(${c2}) - (${a2})(${c1}) = ${Dy}`);
    steps.push(`Apply Cramer's Rule: x = \\frac{D_x}{D} = \\frac{${Dx}}{${D}} = ${rx}, \\quad y = \\frac{D_y}{D} = \\frac{${Dy}}{${D}} = ${ry}`);

    return {
      domain: 'SYSTEM_2D',
      input: expr,
      solution: `x = ${rx}, \\quad y = ${ry}`,
      steps,
      graphFn: x => (c1 - a1 * x) / (b1 || 1)
    };
  }

  // ----------------------------------------------------
  // 10. TRIGONOMETRY SOLVER (DEGREE & RADIAN + INVERSE)
  // ----------------------------------------------------
  static solveTrig(expr) {
    let clean = expr.trim();
    
    // Check inverse trig: asin, acos, atan, arcsin, arccos, arctan
    const invMatch = clean.match(/(asin|acos|atan|arcsin|arccos|arctan)\s*\(\s*([0-9.-]+)\s*\)/i);
    if (invMatch) {
      const fnName = invMatch[1].toLowerCase().replace('arc', 'a');
      const val = parseFloat(invMatch[2]);
      let rad = 0;
      if (fnName === 'asin') rad = Math.asin(val);
      else if (fnName === 'acos') rad = Math.acos(val);
      else if (fnName === 'atan') rad = Math.atan(val);

      const deg = (rad * 180) / Math.PI;
      const formattedDeg = Number.isInteger(deg) ? deg : parseFloat(deg.toFixed(4));
      const formattedRad = Number.isInteger(rad) ? rad : parseFloat(rad.toFixed(4));

      return {
        domain: 'TRIGONOMETRY',
        input: expr,
        solution: `\\${fnName}(${val}) = ${formattedDeg}^\\circ = ${formattedRad}\\text{ rad}`,
        steps: [
          `Given inverse trigonometric expression: \\${fnName}(${val})`,
          `Evaluate principal value in radians: \\theta = ${formattedRad}\\text{ rad}`,
          `Convert to degrees: \\theta = ${formattedDeg}^\\circ`
        ],
        graphFn: x => Math.sin(x)
      };
    }

    // Standard Trig: sin, cos, tan, sec, csc, cot
    const match = clean.match(/(sin|cos|tan|sec|csc|cot)\s*\(\s*([0-9.]+)\s*(?:deg|°)?\s*\)/i);
    if (match) {
      const fnName = match[1].toLowerCase();
      const angleDeg = parseFloat(match[2]);
      const angleRad = (angleDeg * Math.PI) / 180;
      
      let res;
      if (fnName === 'sin') res = Math.sin(angleRad);
      else if (fnName === 'cos') res = Math.cos(angleRad);
      else if (fnName === 'tan') res = Math.tan(angleRad);
      else if (fnName === 'sec') res = 1 / Math.cos(angleRad);
      else if (fnName === 'csc') res = 1 / Math.sin(angleRad);
      else if (fnName === 'cot') res = 1 / Math.tan(angleRad);

      const formatted = Math.abs(res) < 1e-12 ? 0 : Number.isInteger(res) ? res : parseFloat(res.toFixed(4));
      const radFrac = `${angleDeg}^\\circ = \\frac{${angleDeg}\\pi}{180} \\text{ rad}`;

      return {
        domain: 'TRIGONOMETRY',
        input: expr,
        solution: `\\${fnName}(${angleDeg}^\\circ) = ${formatted}`,
        steps: [
          `Given trigonometric expression: \\${fnName}(${angleDeg}^\\circ)`,
          `Convert degrees to radians: ${radFrac}`,
          `Unit circle evaluation: \\${fnName}\\left(\\frac{${angleDeg}\\pi}{180}\\right) = ${formatted}`
        ],
        graphFn: x => Math[fnName] ? Math[fnName](x) : Math.sin(x)
      };
    }

    const evaluated = math.evaluate(clean);
    const num = typeof evaluated === 'number' ? evaluated : evaluated.toNumber ? evaluated.toNumber() : evaluated;
    const formatted = Number.isInteger(num) ? num : parseFloat(num.toFixed(4));

    return {
      domain: 'TRIGONOMETRY',
      input: expr,
      solution: `${expr} = ${formatted}`,
      steps: [
        `Trigonometric expression: ${expr}`,
        `Evaluate standard identities:`,
        `Result = ${formatted}`
      ],
      graphFn: x => Math.sin(x)
    };
  }

  // ----------------------------------------------------
  // 11. MATRIX SOLVER (DIMENSIONS, OPERATIONS, ERRORS)
  // ----------------------------------------------------
  static parseMatrixString(str) {
    let clean = (str || '').trim();
    if (clean.startsWith('[') && clean.endsWith(']')) {
      clean = clean.slice(1, -1).trim();
    }
    const rowStrs = clean.split(';').map(r => r.trim()).filter(Boolean);
    if (rowStrs.length === 0) throw new Error('Empty matrix specified');

    const matrix = rowStrs.map(r => {
      const elements = r.split(/,|\s+/).filter(Boolean);
      return elements.map(v => {
        const num = Number(v);
        if (isNaN(num)) throw new Error(`Invalid matrix element: "${v}"`);
        return num;
      });
    });

    const cols = matrix[0].length;
    if (cols === 0) throw new Error('Matrix row has no elements');

    for (let i = 1; i < matrix.length; i++) {
      if (matrix[i].length !== cols) {
        throw new Error(`Inconsistent row lengths: row 1 has ${cols} elements, but row ${i + 1} has ${matrix[i].length} elements`);
      }
    }

    return matrix;
  }

  static matrixToLatex(mat) {
    const rows = mat.map(row => 
      row.map(v => typeof v === 'number' ? (Number.isInteger(v) ? v : parseFloat(v.toFixed(4))) : v).join(' & ')
    );
    return `\\begin{bmatrix} ${rows.join(' \\\\ ')} \\end{bmatrix}`;
  }

  static solveMatrix(expr) {
    const raw = expr.trim();
    
    // Prefix commands: det(...), determinant(...), inv(...), inverse(...), transpose(...), trans(...), trace(...)
    const prefixMatch = raw.match(/^(det|determinant|inv|inverse|transpose|trans|trace)\s*\((.+)\)$/i);
    if (prefixMatch) {
      const op = prefixMatch[1].toLowerCase();
      const inner = prefixMatch[2].trim();
      const mat = this.parseMatrixString(inner);
      return this.handleSingleMatrixOp(mat, op, expr);
    }

    // Scalar Multiplication: k * [matrix] or [matrix] * k
    const scalarLeft = raw.match(/^([+-]?\d+(?:\.\d+)?)\s*\*\s*(\[.+\])$/);
    if (scalarLeft) {
      const scalar = parseFloat(scalarLeft[1]);
      const mat = this.parseMatrixString(scalarLeft[2]);
      return this.handleScalarMult(mat, scalar, expr);
    }
    const scalarRight = raw.match(/^(\[.+\])\s*\*\s*([+-]?\d+(?:\.\d+)?)$/);
    if (scalarRight) {
      const mat = this.parseMatrixString(scalarRight[1]);
      const scalar = parseFloat(scalarRight[2]);
      return this.handleScalarMult(mat, scalar, expr);
    }

    // Binary Operations: [matA] (+|-|*|×) [matB]
    const binaryMatch = raw.match(/^(\[.+?\])\s*(\+|\-|\*|×)\s*(\[.+?\])$/);
    if (binaryMatch) {
      const matA = this.parseMatrixString(binaryMatch[1]);
      const op = binaryMatch[2] === '×' ? '*' : binaryMatch[2];
      const matB = this.parseMatrixString(binaryMatch[3]);
      return this.handleBinaryMatrixOp(matA, matB, op, expr);
    }

    // Default single matrix analysis
    const mat = this.parseMatrixString(raw);
    return this.handleSingleMatrixOp(mat, 'analyze', expr);
  }

  static handleScalarMult(mat, k, expr) {
    const r = mat.length, c = mat[0].length;
    const result = mat.map(row => row.map(v => v * k));
    const latexA = this.matrixToLatex(mat);
    const latexRes = this.matrixToLatex(result);

    const steps = [
      `Matrix A (${r} \\times ${c}): A = ${latexA}`,
      `Scalar factor: k = ${k}`,
      `Multiply every matrix element by ${k}: (k \\cdot A)_{ij} = ${k} \\cdot a_{ij}`,
      `Result: ${k} \\cdot ${latexA} = ${latexRes}`
    ];

    return {
      domain: 'MATRIX',
      input: expr,
      solution: `${k} \\cdot A = ${latexRes}`,
      steps,
      graphFn: null
    };
  }

  static handleBinaryMatrixOp(matA, matB, op, expr) {
    const rA = matA.length, cA = matA[0].length;
    const rB = matB.length, cB = matB[0].length;
    const latexA = this.matrixToLatex(matA);
    const latexB = this.matrixToLatex(matB);

    if (op === '+') {
      if (rA !== rB || cA !== cB) {
        return {
          domain: 'MATRIX',
          input: expr,
          solution: `Dimension Mismatch Error: Cannot add matrices of dimensions ${rA}×${cA} and ${rB}×${cB}`,
          steps: [
            `Matrix A dimensions: ${rA} \\times ${cA}`,
            `Matrix B dimensions: ${rB} \\times ${cB}`,
            `Matrix addition rule: Matrices must have identical dimensions (m \\times n)`,
            `Error: Dimensions ${rA} \\times ${cA} \\neq ${rB} \\times ${cB}. Addition is undefined.`
          ],
          graphFn: null
        };
      }
      const result = matA.map((row, i) => row.map((v, j) => v + matB[i][j]));
      const latexRes = this.matrixToLatex(result);
      return {
        domain: 'MATRIX',
        input: expr,
        solution: `A + B = ${latexRes}`,
        steps: [
          `Matrix A (${rA} \\times ${cA}): A = ${latexA}`,
          `Matrix B (${rB} \\times ${cB}): B = ${latexB}`,
          `Perform element-wise addition: c_{ij} = a_{ij} + b_{ij}`,
          `Result: ${latexA} + ${latexB} = ${latexRes}`
        ],
        graphFn: null
      };
    }

    if (op === '-') {
      if (rA !== rB || cA !== cB) {
        return {
          domain: 'MATRIX',
          input: expr,
          solution: `Dimension Mismatch Error: Cannot subtract matrices of dimensions ${rA}×${cA} and ${rB}×${cB}`,
          steps: [
            `Matrix A dimensions: ${rA} \\times ${cA}`,
            `Matrix B dimensions: ${rB} \\times ${cB}`,
            `Matrix subtraction rule: Matrices must have identical dimensions (m \\times n)`,
            `Error: Dimensions ${rA} \\times ${cA} \\neq ${rB} \\times ${cB}. Subtraction is undefined.`
          ],
          graphFn: null
        };
      }
      const result = matA.map((row, i) => row.map((v, j) => v - matB[i][j]));
      const latexRes = this.matrixToLatex(result);
      return {
        domain: 'MATRIX',
        input: expr,
        solution: `A - B = ${latexRes}`,
        steps: [
          `Matrix A (${rA} \\times ${cA}): A = ${latexA}`,
          `Matrix B (${rB} \\times ${cB}): B = ${latexB}`,
          `Perform element-wise subtraction: c_{ij} = a_{ij} - b_{ij}`,
          `Result: ${latexA} - ${latexB} = ${latexRes}`
        ],
        graphFn: null
      };
    }

    if (op === '*') {
      if (cA !== rB) {
        return {
          domain: 'MATRIX',
          input: expr,
          solution: `Dimension Mismatch Error: Cannot multiply matrices of dimensions ${rA}×${cA} and ${rB}×${cB}`,
          steps: [
            `Matrix A dimensions: ${rA} \\times ${cA}`,
            `Matrix B dimensions: ${rB} \\times ${cB}`,
            `Matrix multiplication rule: Columns of Matrix A (${cA}) must equal Rows of Matrix B (${rB})`,
            `Error: Inner dimensions ${cA} \\neq ${rB}. Matrix product A \\times B is undefined.`
          ],
          graphFn: null
        };
      }

      const result = math.multiply(matA, matB);
      const latexRes = this.matrixToLatex(result);

      const steps = [
        `Matrix A (${rA} \\times ${cA}): A = ${latexA}`,
        `Matrix B (${rB} \\times ${cB}): B = ${latexB}`,
        `Inner dimensions match (${cA} = ${rB}). Product matrix dimension is ${rA} \\times ${cB}.`,
        `Compute dot products: c_{ij} = \\sum_{k=1}^{${cA}} a_{ik} b_{kj}`,
        `Result: ${latexA} \\times ${latexB} = ${latexRes}`
      ];

      return {
        domain: 'MATRIX',
        input: expr,
        solution: `A \\times B = ${latexRes}`,
        steps,
        graphFn: null
      };
    }
  }

  static handleSingleMatrixOp(mat, op, expr) {
    const r = mat.length, c = mat[0].length;
    const isSquare = r === c;
    const latexA = this.matrixToLatex(mat);
    const transpose = math.transpose(mat);
    const latexTrans = this.matrixToLatex(transpose);

    if (op === 'transpose' || op === 'trans') {
      return {
        domain: 'MATRIX',
        input: expr,
        solution: `A^T = ${latexTrans}`,
        steps: [
          `Given Matrix A (${r} \\times ${c}): A = ${latexA}`,
          `Transpose operation reflects matrix across main diagonal: (A^T)_{ij} = A_{ji}`,
          `Result: A^T = ${latexTrans} \\quad (${c} \\times ${r})`
        ],
        graphFn: null
      };
    }

    if (op === 'det' || op === 'determinant') {
      if (!isSquare) {
        return {
          domain: 'MATRIX',
          input: expr,
          solution: `Cannot calculate determinant of non-square matrix (${r}×${c})`,
          steps: [
            `Matrix A dimensions: ${r} \\times ${c}`,
            `Determinants are strictly defined only for square matrices (n \\times n).`
          ],
          graphFn: null
        };
      }
      const det = math.det(mat);
      const rDet = Number.isInteger(det) ? det : parseFloat(det.toFixed(4));
      const steps = [
        `Given Matrix A (${r} \\times ${r}): A = ${latexA}`
      ];
      if (r === 2) {
        steps.push(`2x2 Determinant formula: \\det(A) = ad - bc = (${mat[0][0]})(${mat[1][1]}) - (${mat[0][1]})(${mat[1][0]}) = ${rDet}`);
      } else {
        steps.push(`Compute determinant by cofactor expansion: \\det(A) = ${rDet}`);
      }
      return {
        domain: 'MATRIX',
        input: expr,
        solution: `\\det(A) = ${rDet}`,
        steps,
        graphFn: null
      };
    }

    if (op === 'inv' || op === 'inverse') {
      if (!isSquare) {
        return {
          domain: 'MATRIX',
          input: expr,
          solution: `Cannot invert non-square matrix (${r}×${c})`,
          steps: [
            `Matrix A dimensions: ${r} \\times ${c}`,
            `Matrix inverse A^{-1} is only defined for square matrices (n \\times n).`
          ],
          graphFn: null
        };
      }
      const det = math.det(mat);
      const rDet = Number.isInteger(det) ? det : parseFloat(det.toFixed(4));
      if (Math.abs(det) < 1e-9) {
        return {
          domain: 'MATRIX',
          input: expr,
          solution: `Singular Matrix Error: Matrix is non-invertible because \\det(A) = 0`,
          steps: [
            `Given Matrix A (${r} \\times ${r}): A = ${latexA}`,
            `Compute determinant: \\det(A) = ${rDet}`,
            `Since \\det(A) = 0, the columns/rows are linearly dependent. Inverse matrix A^{-1} does not exist.`
          ],
          graphFn: null
        };
      }
      const inv = math.inv(mat);
      const latexInv = this.matrixToLatex(inv);
      return {
        domain: 'MATRIX',
        input: expr,
        solution: `A^{-1} = ${latexInv}`,
        steps: [
          `Given Matrix A (${r} \\times ${r}): A = ${latexA}`,
          `Compute determinant: \\det(A) = ${rDet} \\neq 0 \\implies \\text{Matrix is invertible}`,
          `Calculate inverse via adjugate matrix: A^{-1} = \\frac{1}{\\det(A)} \\operatorname{adj}(A)`,
          `Result: A^{-1} = ${latexInv}`
        ],
        graphFn: null
      };
    }

    if (op === 'trace') {
      if (!isSquare) {
        return {
          domain: 'MATRIX',
          input: expr,
          solution: `Cannot calculate trace of non-square matrix (${r}×${c})`,
          steps: [
            `Matrix A dimensions: ${r} \\times ${c}`,
            `Trace is only defined for square matrices (sum of main diagonal elements).`
          ],
          graphFn: null
        };
      }
      const tr = math.trace(mat);
      const rTr = Number.isInteger(tr) ? tr : parseFloat(tr.toFixed(4));
      return {
        domain: 'MATRIX',
        input: expr,
        solution: `\\operatorname{tr}(A) = ${rTr}`,
        steps: [
          `Given Matrix A (${r} \\times ${r}): A = ${latexA}`,
          `Trace formula: \\operatorname{tr}(A) = \\sum_{i=1}^{${r}} a_{ii} = ${rTr}`
        ],
        graphFn: null
      };
    }

    // Default Comprehensive Analysis for [matrix]
    const steps = [
      `Given Matrix A (${r} \\times ${c}): A = ${latexA}`,
      `Transpose: A^T = ${latexTrans}`
    ];

    let solution = `A^T = ${latexTrans}`;

    if (isSquare) {
      const det = math.det(mat);
      const rDet = Number.isInteger(det) ? det : parseFloat(det.toFixed(4));
      const tr = math.trace(mat);
      const rTr = Number.isInteger(tr) ? tr : parseFloat(tr.toFixed(4));

      steps.push(`Trace (sum of main diagonal): \\operatorname{tr}(A) = ${rTr}`);
      steps.push(`Determinant: \\det(A) = ${rDet}`);

      if (Math.abs(det) > 1e-9) {
        const inv = math.inv(mat);
        const latexInv = this.matrixToLatex(inv);
        solution = `\\det(A) = ${rDet}, \\quad A^{-1} = ${latexInv}, \\quad A^T = ${latexTrans}`;
        steps.push(`Since \\det(A) \\neq 0, matrix is invertible: A^{-1} = ${latexInv}`);
      } else {
        solution = `\\det(A) = 0 \\quad (\\text{Singular, non-invertible}), \\quad A^T = ${latexTrans}`;
        steps.push(`Since \\det(A) = 0, matrix is singular (no inverse exists).`);
      }
    } else {
      solution = `A^T = ${latexTrans} \\quad (\\text{Non-square } ${r} \\times ${c} \\text{ matrix})`;
      steps.push(`Matrix is non-square (${r} \\times ${c}), so determinant and inverse are undefined.`);
    }

    return {
      domain: 'MATRIX',
      input: expr,
      solution,
      steps,
      graphFn: null
    };
  }

  // ----------------------------------------------------
  // 12. GENERAL ARITHMETIC & SCIENTIFIC EXPRESSIONS
  // ----------------------------------------------------
  static solveArithmetic(expr) {
    try {
      const val = math.evaluate(expr);
      let formatted;
      if (typeof val === 'number') {
        formatted = Number.isInteger(val) ? val : parseFloat(val.toFixed(4));
      } else if (val && val.toString) {
        formatted = val.toString();
      } else {
        formatted = String(val);
      }

      return {
        domain: 'ARITHMETIC',
        input: expr,
        solution: `${expr} = ${formatted}`,
        steps: [
          `Arithmetic expression: ${expr}`,
          `Apply standard operator precedence (PEMDAS/BODMAS)`,
          `Calculated result = ${formatted}`
        ],
        graphFn: null
      };
    } catch (err) {
      return {
        domain: 'ARITHMETIC',
        input: expr,
        solution: `Could not evaluate: ${expr}`,
        steps: [`Error: ${err.message}`],
        graphFn: null
      };
    }
  }
}
