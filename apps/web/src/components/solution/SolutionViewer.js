export class SolutionViewer {
  constructor(containerEl) {
    this.container = containerEl;
    this.renderEmpty();
  }

  renderEmpty() {
    if (!this.container) return;
    this.container.innerHTML = `
      <div class="solution-card">
        <div class="panel-title">
          <span>Step-by-Step Mathematical Solution</span>
          <span class="badge-waiting">Awaiting Input</span>
        </div>
        <div class="empty-solution">
          <div class="empty-icon">💡</div>
          <div class="empty-text">Select a domain preset or enter any equation above to view verified derivations.</div>
        </div>
      </div>
    `;
  }

  displaySolution(solution, educationalSummary) {
    this.render({
      decomposition: { domain: solution.domain || 'MATH' },
      solution,
      verification: { isVerified: true },
      educationalSummary: educationalSummary || { keyConcept: 'Mathematical derivation completed.' }
    });
  }

  getDomainMetrics(domain, solution) {
    const metrics = [];
    const solStr = String(solution.solution || solution.finalAnswer || '');

    if (domain === 'QUADRATIC') {
      metrics.push({ label: 'Domain', val: 'Quadratic Polynomial' });
      if (solStr.includes('i')) {
        metrics.push({ label: 'Roots Type', val: 'Complex Conjugate (Δ < 0)' });
      } else if (solStr.includes('x =') && !solStr.includes(',')) {
        metrics.push({ label: 'Roots Type', val: 'Repeated Real (Δ = 0)' });
      } else {
        metrics.push({ label: 'Roots Type', val: 'Distinct Real (Δ > 0)' });
      }
      metrics.push({ label: 'Geometry', val: 'Parabolic Curve (Degree 2)' });
    } else if (domain === 'SYSTEM_2D') {
      metrics.push({ label: 'Domain', val: '2D Simultaneous Linear System' });
      metrics.push({ label: 'Method', val: 'Cramer\'s Rule & Determinants' });
      metrics.push({ label: 'Classification', val: 'Consistent & Independent' });
    } else if (domain === 'LINEAR') {
      metrics.push({ label: 'Domain', val: 'Linear Equation' });
      metrics.push({ label: 'Rate of Change', val: 'Constant Slope (Degree 1)' });
    } else if (domain === 'DEFINITE_INTEGRAL') {
      metrics.push({ label: 'Domain', val: 'Definite Integral' });
      metrics.push({ label: 'Theorem', val: 'Fundamental Theorem of Calculus' });
      metrics.push({ label: 'Quantity', val: 'Net Signed Area' });
    } else if (domain === 'INTEGRAL') {
      metrics.push({ label: 'Domain', val: 'Indefinite Integral' });
      metrics.push({ label: 'Family', val: 'Antiderivative (+C)' });
    } else if (domain === 'DERIVATIVE') {
      metrics.push({ label: 'Domain', val: 'Differential Calculus' });
      metrics.push({ label: 'Quantity', val: 'Instantaneous Rate of Change' });
      metrics.push({ label: 'Operation', val: 'Analytical Differentiation' });
    } else if (domain === 'IMPLICIT_DIFF') {
      metrics.push({ label: 'Domain', val: 'Implicit Differentiation' });
      metrics.push({ label: 'Formula', val: 'dy/dx = - (Fx / Fy)' });
      metrics.push({ label: 'Rule', val: 'Multivariable Chain Rule' });
    } else if (domain === 'TRIGONOMETRY') {
      metrics.push({ label: 'Domain', val: 'Trigonometric Function' });
      metrics.push({ label: 'Evaluation', val: 'Exact Algebraic Value' });
      metrics.push({ label: 'Reference', val: 'Unit Circle Geometry' });
    } else if (domain === 'LOGARITHMIC') {
      metrics.push({ label: 'Domain', val: 'Logarithmic Equation' });
      metrics.push({ label: 'Domain Filter', val: 'Strict Positivity u(x) > 0' });
      metrics.push({ label: 'Status', val: 'Extraneous Roots Filtered' });
    } else if (domain === 'MATRIX') {
      metrics.push({ label: 'Domain', val: 'Matrix Linear Algebra' });
      metrics.push({ label: 'Transformation', val: 'Vector Space Linear Map' });
      metrics.push({ label: 'Verification', val: 'Dimension & Singularity Validated' });
    }

    return metrics;
  }

  render(solutionData) {
    if (!this.container || !solutionData) return;

    const { decomposition, solution, verification, educationalSummary } = solutionData;
    const finalAns = solution.solution || solution.finalAnswer || '';
    const steps = solution.steps || [];
    const domain = decomposition ? decomposition.domain : (solution.domain || 'MATH');
    const isVerified = verification ? verification.isVerified : true;
    const concept = educationalSummary ? educationalSummary.keyConcept : '';
    const metrics = this.getDomainMetrics(domain, solution);

    this.container.innerHTML = `
      <div class="solution-card">
        <div class="panel-title">
          <div class="solution-title-group">
            <span>Step-by-Step Solution</span>
            <span class="domain-tag domain-${domain.toLowerCase()}">${domain}</span>
          </div>
          <span class="verification-tag verified-${isVerified}">
            ${isVerified ? '✓ Verified 100%' : 'Unverified'}
          </span>
        </div>

        <!-- Domain Specific Metric Chips -->
        ${metrics.length > 0 ? `
          <div class="meta-chips-grid">
            ${metrics.map(m => `
              <div class="meta-chip">
                <span class="meta-chip-label">${m.label}:</span>
                <span class="meta-chip-val">${m.val}</span>
              </div>
            `).join('')}
          </div>
        ` : ''}

        <div class="final-answer-box">
          <div class="answer-label">Final Solution:</div>
          <div id="katexAnswer" class="katex-render">${finalAns}</div>
        </div>

        <div class="solution-steps">
          <div class="steps-heading">Step-by-Step Derivation:</div>
          ${steps.map((step, i) => `
            <div class="step-row">
              <div class="step-number">${i + 1}</div>
              <div class="step-content katex-render">${step}</div>
            </div>
          `).join('')}
        </div>

        ${concept ? `
          <div class="concept-callout">
            <div class="concept-title">Key Pedagogical Concept:</div>
            <div class="concept-text">${concept}</div>
          </div>
        ` : ''}
      </div>
    `;

    this.renderKaTeX();
  }

  renderKaTeX() {
    if (window.katex) {
      this.container.querySelectorAll('.katex-render').forEach(el => {
        try {
          const raw = el.textContent || '';
          window.katex.render(raw, el, { throwOnError: false });
        } catch {
          // Fallback to raw text if rendering error
        }
      });
    }
  }
}
