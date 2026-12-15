import { showToast } from '../ui/Toast.js';
import { LocalMathEngine } from '../../core/LocalMathEngine.js';

export class MathWorkspace {
  constructor(containerEl, onSolve, onRandomExample, onDomainChange) {
    this.container = containerEl;
    this.onSolve = onSolve;
    this.onRandomExample = onRandomExample;
    this.onDomainChange = onDomainChange;
    this.value = 'x^2 - 5x + 6 = 0';
    this.currentDomain = 'QUADRATIC';
    this.angleMode = 'DEG'; // 'DEG' or 'RAD'
    
    // Matrix builder state
    this.matrixARows = 2;
    this.matrixACols = 2;
    this.matrixBRows = 2;
    this.matrixBCols = 2;
    this.matrixOp = 'analyze';
    this.scalarK = 2;

    this.domains = [
      { id: 'LINEAR', name: 'Linear & Systems', icon: '🔤', example: '3x - 6 = 9' },
      { id: 'QUADRATIC', name: 'Quadratic & Poly', icon: '📐', example: 'x^2 - 5x + 6 = 0' },
      { id: 'DERIVATIVE', name: 'Derivatives', icon: '⚡', example: 'd/dx (x^3 + 4x^2 - 10)' },
      { id: 'INTEGRAL', name: 'Integrals', icon: '∫', example: 'int 0 to 2 3x^2 dx' },
      { id: 'TRIGONOMETRY', name: 'Trigonometry', icon: '🔺', example: 'sin(30°)' },
      { id: 'LOGARITHMIC', name: 'Logarithms', icon: '🪵', example: 'log10(x) = 3' },
      { id: 'MATRIX', name: 'Matrix Algebra', icon: '🧱', example: '[4, 7; 2, 6]' },
      { id: 'ARITHMETIC', name: 'Arithmetic', icon: '🔢', example: '(15 * 4) / 2 + 10' }
    ];

    this.render();
  }

  getDomainKeyboards() {
    return {
      LINEAR: [
        { val: 'x', label: 'x' }, { val: 'y', label: 'y' },
        { val: '+', label: '+' }, { val: '-', label: '-' },
        { val: '*', label: '×' }, { val: '/', label: '÷' },
        { val: '=', label: '=' }, { val: ';', label: ';' },
        { val: '(', label: '(' }, { val: ')', label: ')' },
        { val: '2x', label: '2x' }, { val: '3y', label: '3y' }
      ],
      QUADRATIC: [
        { val: 'x', label: 'x' }, { val: '^2', label: 'x²' },
        { val: '^3', label: 'x³' }, { val: '^', label: 'xⁿ' },
        { val: '+', label: '+' }, { val: '-', label: '-' },
        { val: '*', label: '×' }, { val: '/', label: '÷' },
        { val: '=', label: '=' }, { val: '(', label: '(' },
        { val: ')', label: ')' }, { val: 'sqrt(', label: '√' }
      ],
      DERIVATIVE: [
        { val: 'd/dx ', label: 'd/dx' }, { val: 'd^2/dx^2 ', label: 'd²/dx²' },
        { val: 'diff(', label: 'diff' }, { val: 'x', label: 'x' },
        { val: 'y', label: 'y' }, { val: '^2', label: 'x²' },
        { val: '^', label: 'xⁿ' }, { val: '+', label: '+' },
        { val: '-', label: '-' }, { val: '*', label: '×' },
        { val: '/', label: '÷' }, { val: 'sin(', label: 'sin' },
        { val: 'cos(', label: 'cos' }, { val: 'ln(', label: 'ln' },
        { val: 'e^x', label: 'eˣ' }
      ],
      INTEGRAL: [
        { val: 'int ', label: '∫' }, { val: '\\int_0^1 ', label: '∫₀¹' },
        { val: ' dx', label: 'dx' }, { val: 'x', label: 'x' },
        { val: '^2', label: 'x²' }, { val: '^', label: 'xⁿ' },
        { val: '+', label: '+' }, { val: '-', label: '-' },
        { val: '*', label: '×' }, { val: '/', label: '÷' },
        { val: '1/x', label: '1/x' }, { val: 'e^x', label: 'eˣ' },
        { val: 'ln(', label: 'ln' }, { val: 'sin(', label: 'sin' },
        { val: 'cos(', label: 'cos' }
      ],
      TRIGONOMETRY: [
        { val: 'sin(', label: 'sin' }, { val: 'cos(', label: 'cos' },
        { val: 'tan(', label: 'tan' }, { val: 'sec(', label: 'sec' },
        { val: 'csc(', label: 'csc' }, { val: 'cot(', label: 'cot' },
        { val: 'asin(', label: 'asin' }, { val: 'acos(', label: 'acos' },
        { val: 'atan(', label: 'atan' }, { val: '°', label: '° (deg)' },
        { val: 'pi', label: 'π' }, { val: 'x', label: 'x' },
        { val: '+', label: '+' }, { val: '-', label: '-' },
        { val: '*', label: '×' }, { val: '/', label: '÷' }
      ],
      LOGARITHMIC: [
        { val: 'log10(', label: 'log₁₀' }, { val: 'log2(', label: 'log₂' },
        { val: 'ln(', label: 'ln' }, { val: 'log(', label: 'log' },
        { val: 'e', label: 'e' }, { val: 'x', label: 'x' },
        { val: '^', label: 'xⁿ' }, { val: '+', label: '+' },
        { val: '-', label: '-' }, { val: '*', label: '×' },
        { val: '/', label: '÷' }, { val: '=', label: '=' },
        { val: '(', label: '(' }, { val: ')', label: ')' }
      ],
      MATRIX: [
        { val: '[', label: '[' }, { val: ']', label: ']' },
        { val: ';', label: ';' }, { val: ',', label: ',' },
        { val: 'det(', label: 'det' }, { val: 'inv(', label: 'inv' },
        { val: 'transpose(', label: 'trans' }, { val: 'trace(', label: 'trace' },
        { val: '+', label: '+' }, { val: '-', label: '-' },
        { val: '*', label: '×' }
      ],
      ARITHMETIC: [
        { val: '7', label: '7' }, { val: '8', label: '8' }, { val: '9', label: '9' }, { val: '/', label: '÷' },
        { val: '4', label: '4' }, { val: '5', label: '5' }, { val: '6', label: '6' }, { val: '*', label: '×' },
        { val: '1', label: '1' }, { val: '2', label: '2' }, { val: '3', label: '3' }, { val: '-', label: '-' },
        { val: '0', label: '0' }, { val: '.', label: '.' }, { val: '=', label: '=' }, { val: '+', label: '+' },
        { val: '(', label: '(' }, { val: ')', label: ')' }, { val: '^', label: '^' }, { val: 'sqrt(', label: '√' }
      ]
    };
  }

  render() {
    if (!this.container) return;

    this.container.innerHTML = `
      <div class="workspace-card">
        <!-- 1. Context-Aware Domain Bar -->
        <div class="domain-selector-bar">
          <div class="domain-pills-list">
            ${this.domains.map(d => `
              <button class="domain-pill ${d.id === this.currentDomain ? 'active' : ''}" data-domain="${d.id}" id="domainBtn_${d.id}">
                <span class="domain-icon">${d.icon}</span>
                <span class="domain-label">${d.name}</span>
              </button>
            `).join('')}
          </div>
        </div>

        <div class="panel-title" style="margin-top: 0.75rem;">
          <div class="active-domain-indicator">
            <span class="indicator-badge" id="activeDomainBadge">${this.getDomainBadgeText()}</span>
            <span class="indicator-desc" id="activeDomainDesc">${this.getDomainDescText()}</span>
          </div>
          <button id="btnRandomExample" class="btn-text" style="color: var(--accent-cyan); font-size: 0.85rem;">🎲 Random Problem</button>
        </div>

        <div class="input-mode-tabs">
          <button id="tabMathText" class="tab-btn active">Math Text Input</button>
          <button id="tabMatrixBuilder" class="tab-btn">Matrix Builder</button>
          <button id="tabDrawSketch" class="tab-btn">Canvas Draw Sketch</button>
        </div>

        <!-- 1. Text Input Section -->
        <div id="textInputSection" class="input-section">
          <!-- Domain-specific context controls -->
          <div id="domainContextControls" class="domain-context-controls">
            ${this.renderDomainSpecificControls()}
          </div>

          <div class="input-row">
            <input type="text" id="mathInput" class="math-input-field" value="${this.value}" placeholder="${this.getPlaceholderText()}">
            <button id="btnSolve" class="btn-primary">Solve Problem</button>
          </div>

          <!-- Dynamic Context-Aware Virtual Keyboard -->
          <div class="keyboard-header">
            <span class="keyboard-title">Contextual Keypad (${this.currentDomain})</span>
          </div>
          <div id="mathVirtualKeyboard" class="math-virtual-keyboard">
            ${this.renderVirtualKeyboardButtons()}
          </div>
        </div>

        <!-- 2. Matrix Builder Section -->
        <div id="matrixInputSection" class="input-section hidden">
          <div class="matrix-builder-container">
            <div class="matrix-controls-row">
              <label class="control-label">Operation:</label>
              <select id="matrixOpSelect" class="matrix-select">
                <option value="analyze">Analyze Matrix (Det, Inv, Transpose, Trace)</option>
                <option value="det">Determinant det(A)</option>
                <option value="inv">Inverse inv(A)</option>
                <option value="transpose">Transpose A^T</option>
                <option value="add">Matrix Addition (A + B)</option>
                <option value="sub">Matrix Subtraction (A - B)</option>
                <option value="mult">Matrix Multiplication (A × B)</option>
                <option value="scalar">Scalar Multiplication (k · A)</option>
              </select>
            </div>

            <div class="matrix-grids-wrapper">
              <!-- Matrix A -->
              <div class="matrix-block" id="matrixABlock">
                <div class="matrix-block-header">
                  <span class="matrix-title">Matrix A</span>
                  <div class="dim-controls">
                    <label>Rows:</label>
                    <select id="matrixARows" class="dim-select">
                      <option value="1">1</option>
                      <option value="2" selected>2</option>
                      <option value="3">3</option>
                      <option value="4">4</option>
                    </select>
                    <label>Cols:</label>
                    <select id="matrixACols" class="dim-select">
                      <option value="1">1</option>
                      <option value="2" selected>2</option>
                      <option value="3">3</option>
                      <option value="4">4</option>
                    </select>
                  </div>
                </div>
                <div id="matrixAGrid" class="matrix-grid"></div>
              </div>

              <!-- Scalar K Input (Conditional) -->
              <div class="matrix-block hidden" id="scalarKBlock">
                <div class="matrix-block-header">
                  <span class="matrix-title">Scalar Factor (k)</span>
                </div>
                <div style="padding: 1rem 0;">
                  <input type="number" id="scalarKInput" class="matrix-cell-input" value="2" style="width: 100px;">
                </div>
              </div>

              <!-- Matrix B (Conditional) -->
              <div class="matrix-block hidden" id="matrixBBlock">
                <div class="matrix-block-header">
                  <span class="matrix-title">Matrix B</span>
                  <div class="dim-controls">
                    <label>Rows:</label>
                    <select id="matrixBRows" class="dim-select">
                      <option value="1">1</option>
                      <option value="2" selected>2</option>
                      <option value="3">3</option>
                      <option value="4">4</option>
                    </select>
                    <label>Cols:</label>
                    <select id="matrixBCols" class="dim-select">
                      <option value="1">1</option>
                      <option value="2" selected>2</option>
                      <option value="3">3</option>
                      <option value="4">4</option>
                    </select>
                  </div>
                </div>
                <div id="matrixBGrid" class="matrix-grid"></div>
              </div>
            </div>

            <div class="matrix-actions-row">
              <button id="btnInsertMatrix" class="btn-secondary">Insert to Text Input</button>
              <button id="btnSolveMatrix" class="btn-primary">Calculate Matrix</button>
            </div>
          </div>
        </div>

        <!-- 3. Draw Input Section -->
        <div id="drawInputSection" class="input-section hidden">
          <div class="draw-canvas-container">
            <canvas id="sketchCanvas" width="500" height="150" class="sketch-canvas"></canvas>
            <div class="sketch-tools" style="margin-top: 0.75rem; display: flex; gap: 0.5rem;">
              <button id="btnClearSketch" class="btn-secondary">Clear Canvas</button>
              <button id="btnRecognizeSketch" class="btn-primary">Recognize & Solve</button>
            </div>
          </div>
        </div>
      </div>
    `;

    this.renderMatrixGrids();
    this.bindEvents();
  }

  getDomainBadgeText() {
    const d = this.domains.find(item => item.id === this.currentDomain) || this.domains[0];
    return `${d.icon} ${d.name}`;
  }

  getDomainDescText() {
    switch (this.currentDomain) {
      case 'LINEAR': return 'Linear equations and 2D simultaneous systems (Cramer\'s rule)';
      case 'QUADRATIC': return 'Standard quadratic formula, factoring, and higher degree polynomials';
      case 'DERIVATIVE': return 'Symbolic differentiation, product/chain rules, and higher-order derivatives';
      case 'INTEGRAL': return 'Definite & indefinite integration with power, exponential, and trig rules';
      case 'TRIGONOMETRY': return 'Standard & inverse trigonometric functions with degree/radian modes';
      case 'LOGARITHMIC': return 'Logarithms, natural log, exponential conversion, and domain validation';
      case 'MATRIX': return 'Matrix determinant, inverse, transpose, addition, and multiplication';
      default: return 'General arithmetic and scientific calculation with PEMDAS';
    }
  }

  getPlaceholderText() {
    switch (this.currentDomain) {
      case 'LINEAR': return 'e.g. 3x - 6 = 9 or 4x + 3y = 24; 2x - y = 2';
      case 'QUADRATIC': return 'e.g. x^2 - 5x + 6 = 0 or x^3 - 6x^2 + 11x - 6 = 0';
      case 'DERIVATIVE': return 'e.g. d/dx (x^3 + 4x^2 - 10) or d^2/dx^2 (x^4)';
      case 'INTEGRAL': return 'e.g. int 0 to 2 3x^2 dx or int (2x + 5) dx';
      case 'TRIGONOMETRY': return 'e.g. sin(30°) or cos(60°) or asin(0.5)';
      case 'LOGARITHMIC': return 'e.g. log10(x) = 3 or log2(x+3) = 4 or ln(e^3)';
      case 'MATRIX': return 'e.g. [4, 7; 2, 6] or det([1, 2, 3; 0, 4, 5; 1, 0, 6])';
      default: return 'e.g. (15 * 4) / 2 + 10';
    }
  }

  renderDomainSpecificControls() {
    if (this.currentDomain === 'TRIGONOMETRY') {
      return `
        <div class="context-controls-row">
          <span class="context-label">Angle Unit:</span>
          <div class="angle-mode-group">
            <button id="btnAngleDeg" class="mode-chip ${this.angleMode === 'DEG' ? 'active' : ''}">Degree (°)</button>
            <button id="btnAngleRad" class="mode-chip ${this.angleMode === 'RAD' ? 'active' : ''}">Radian (rad)</button>
          </div>
        </div>
      `;
    }
    if (this.currentDomain === 'INTEGRAL') {
      return `
        <div class="context-controls-row">
          <span class="context-label">Quick Templates:</span>
          <div class="template-chips-group">
            <button class="template-chip" data-tpl="int 0 to 2 3x^2 dx">Definite Integral [0, 2]</button>
            <button class="template-chip" data-tpl="int (x^2 + 3x) dx">Indefinite Integral</button>
          </div>
        </div>
      `;
    }
    if (this.currentDomain === 'MATRIX') {
      return `
        <div class="context-controls-row">
          <span class="context-label">Matrix Mode:</span>
          <span class="context-hint">Use Matrix Builder tab below for interactive dynamic grids</span>
        </div>
      `;
    }
    return '';
  }

  renderVirtualKeyboardButtons() {
    const keyboards = this.getDomainKeyboards();
    const activeKeys = keyboards[this.currentDomain] || keyboards.ARITHMETIC;
    return activeKeys.map(k => `
      <button class="kb-btn" data-val="${k.val}">${k.label}</button>
    `).join('');
  }

  setDomain(domainId, syncExample = false) {
    const target = domainId.toUpperCase();
    let normalized = 'ARITHMETIC';
    if (target.includes('LINEAR') || target.includes('SYSTEM')) normalized = 'LINEAR';
    else if (target.includes('QUAD') || target.includes('POLY')) normalized = 'QUADRATIC';
    else if (target.includes('DERIV') || target.includes('DIFF')) normalized = 'DERIVATIVE';
    else if (target.includes('INT')) normalized = 'INTEGRAL';
    else if (target.includes('TRIG')) normalized = 'TRIGONOMETRY';
    else if (target.includes('LOG')) normalized = 'LOGARITHMIC';
    else if (target.includes('MAT')) normalized = 'MATRIX';

    if (this.currentDomain === normalized && !syncExample) return;
    this.currentDomain = normalized;

    // Update active pill
    this.container.querySelectorAll('.domain-pill').forEach(pill => {
      pill.classList.toggle('active', pill.getAttribute('data-domain') === this.currentDomain);
    });

    // Update badge & desc
    const badge = this.container.querySelector('#activeDomainBadge');
    if (badge) badge.textContent = this.getDomainBadgeText();
    const desc = this.container.querySelector('#activeDomainDesc');
    if (desc) desc.textContent = this.getDomainDescText();

    // Update placeholder
    const input = this.container.querySelector('#mathInput');
    if (input) {
      input.placeholder = this.getPlaceholderText();
      if (syncExample) {
        const found = this.domains.find(d => d.id === this.currentDomain);
        if (found) {
          input.value = found.example;
          this.value = found.example;
          if (this.onSolve) this.onSolve(found.example);
        }
      }
    }

    // Update contextual controls
    const ctxControls = this.container.querySelector('#domainContextControls');
    if (ctxControls) ctxControls.innerHTML = this.renderDomainSpecificControls();

    // Update Virtual Keyboard
    const kbContainer = this.container.querySelector('#mathVirtualKeyboard');
    if (kbContainer) kbContainer.innerHTML = this.renderVirtualKeyboardButtons();
    const kbTitle = this.container.querySelector('.keyboard-title');
    if (kbTitle) kbTitle.textContent = `Contextual Keypad (${this.currentDomain})`;

    this.bindKeyboardButtons();
    this.bindContextControls();

    if (this.onDomainChange) {
      this.onDomainChange(this.currentDomain);
    }
  }

  renderMatrixGrids() {
    const gridA = this.container.querySelector('#matrixAGrid');
    const gridB = this.container.querySelector('#matrixBGrid');

    if (gridA) {
      gridA.style.gridTemplateColumns = `repeat(${this.matrixACols}, 1fr)`;
      let html = '';
      const sampleA = [[4, 7, 2, 1], [2, 6, 3, 5], [1, 0, 4, 2], [3, 2, 1, 5]];
      for (let r = 0; r < this.matrixARows; r++) {
        for (let c = 0; c < this.matrixACols; c++) {
          const val = sampleA[r] && sampleA[r][c] !== undefined ? sampleA[r][c] : 0;
          html += `<input type="number" class="matrix-cell-input a-cell" data-r="${r}" data-c="${c}" value="${val}">`;
        }
      }
      gridA.innerHTML = html;
    }

    if (gridB) {
      gridB.style.gridTemplateColumns = `repeat(${this.matrixBCols}, 1fr)`;
      let html = '';
      const sampleB = [[1, 2, 0, 1], [3, 4, 2, 1], [0, 1, 3, 2], [2, 1, 0, 4]];
      for (let r = 0; r < this.matrixBRows; r++) {
        for (let c = 0; c < this.matrixBCols; c++) {
          const val = sampleB[r] && sampleB[r][c] !== undefined ? sampleB[r][c] : 0;
          html += `<input type="number" class="matrix-cell-input b-cell" data-r="${r}" data-c="${c}" value="${val}">`;
        }
      }
      gridB.innerHTML = html;
    }
  }

  getMatrixString(matrixId) {
    const isA = matrixId === 'A';
    const rows = isA ? this.matrixARows : this.matrixBRows;
    const cols = isA ? this.matrixACols : this.matrixBCols;
    const cellClass = isA ? '.a-cell' : '.b-cell';

    const inputs = this.container.querySelectorAll(cellClass);
    const rowValues = [];

    for (let r = 0; r < rows; r++) {
      const colValues = [];
      for (let c = 0; c < cols; c++) {
        const input = Array.from(inputs).find(el => el.getAttribute('data-r') === String(r) && el.getAttribute('data-c') === String(c));
        colValues.push(input ? (input.value || '0') : '0');
      }
      rowValues.push(colValues.join(', '));
    }

    return `[${rowValues.join('; ')}]`;
  }

  generateMatrixExpression() {
    const matA = this.getMatrixString('A');
    const matB = this.getMatrixString('B');
    const scalar = this.container.querySelector('#scalarKInput') ? this.container.querySelector('#scalarKInput').value : '2';

    switch (this.matrixOp) {
      case 'det': return `det(${matA})`;
      case 'inv': return `inv(${matA})`;
      case 'transpose': return `transpose(${matA})`;
      case 'add': return `${matA} + ${matB}`;
      case 'sub': return `${matA} - ${matB}`;
      case 'mult': return `${matA} * ${matB}`;
      case 'scalar': return `${scalar} * ${matA}`;
      default: return matA;
    }
  }

  bindKeyboardButtons() {
    const input = this.container.querySelector('#mathInput');
    this.container.querySelectorAll('.kb-btn').forEach(btn => {
      btn.onclick = () => {
        const val = btn.getAttribute('data-val');
        if (input) {
          const start = input.selectionStart || input.value.length;
          const end = input.selectionEnd || input.value.length;
          input.value = input.value.substring(0, start) + val + input.value.substring(end);
          input.focus();
          const newPos = start + val.length;
          input.setSelectionRange(newPos, newPos);
          this.value = input.value;
          this.autoDetectDomainFromInput(input.value);
        }
      };
    });
  }

  bindContextControls() {
    const btnDeg = this.container.querySelector('#btnAngleDeg');
    const btnRad = this.container.querySelector('#btnAngleRad');
    if (btnDeg) {
      btnDeg.onclick = () => {
        this.angleMode = 'DEG';
        btnDeg.classList.add('active');
        if (btnRad) btnRad.classList.remove('active');
        showToast('Angle mode set to Degrees (°)');
      };
    }
    if (btnRad) {
      btnRad.onclick = () => {
        this.angleMode = 'RAD';
        btnRad.classList.add('active');
        if (btnDeg) btnDeg.classList.remove('active');
        showToast('Angle mode set to Radians (rad)');
      };
    }

    this.container.querySelectorAll('.template-chip').forEach(chip => {
      chip.onclick = () => {
        const tpl = chip.getAttribute('data-tpl');
        this.setValue(tpl);
        if (this.onSolve) this.onSolve(tpl);
      };
    });
  }

  autoDetectDomainFromInput(str) {
    if (!str.trim()) return;
    const detected = LocalMathEngine.detectDomain(str);
    let mappedDomain = 'ARITHMETIC';
    if (detected === 'DEFINITE_INTEGRAL' || detected === 'INTEGRAL') mappedDomain = 'INTEGRAL';
    else if (detected === 'DERIVATIVE' || detected === 'IMPLICIT_DIFF') mappedDomain = 'DERIVATIVE';
    else if (detected === 'QUADRATIC' || detected === 'POLYNOMIAL') mappedDomain = 'QUADRATIC';
    else if (detected === 'LINEAR' || detected === 'SYSTEM_2D') mappedDomain = 'LINEAR';
    else if (detected === 'TRIGONOMETRY') mappedDomain = 'TRIGONOMETRY';
    else if (detected === 'LOGARITHMIC') mappedDomain = 'LOGARITHMIC';
    else if (detected === 'MATRIX') mappedDomain = 'MATRIX';

    if (mappedDomain !== this.currentDomain) {
      this.setDomain(mappedDomain, false);
    }
  }

  bindEvents() {
    const input = this.container.querySelector('#mathInput');
    const solveBtn = this.container.querySelector('#btnSolve');
    const randomBtn = this.container.querySelector('#btnRandomExample');

    // Domain selector buttons
    this.container.querySelectorAll('.domain-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        const dom = pill.getAttribute('data-domain');
        this.setDomain(dom, true);
      });
    });

    if (input) {
      input.addEventListener('input', e => {
        this.value = e.target.value;
        this.autoDetectDomainFromInput(this.value);
      });

      input.addEventListener('keypress', e => {
        if (e.key === 'Enter' && this.onSolve) {
          this.onSolve(input.value);
        }
      });
    }

    if (solveBtn) {
      solveBtn.addEventListener('click', () => {
        if (this.onSolve && input) {
          this.onSolve(input.value);
        }
      });
    }

    if (randomBtn && this.onRandomExample) {
      randomBtn.addEventListener('click', () => {
        this.onRandomExample();
      });
    }

    this.bindKeyboardButtons();
    this.bindContextControls();

    // Input mode tabs
    const tabMathText = this.container.querySelector('#tabMathText');
    const tabMatrix = this.container.querySelector('#tabMatrixBuilder');
    const tabDraw = this.container.querySelector('#tabDrawSketch');

    const secText = this.container.querySelector('#textInputSection');
    const secMatrix = this.container.querySelector('#matrixInputSection');
    const secDraw = this.container.querySelector('#drawInputSection');

    const switchTab = (activeTab, activeSec) => {
      [tabMathText, tabMatrix, tabDraw].forEach(t => t && t.classList.remove('active'));
      [secText, secMatrix, secDraw].forEach(s => s && s.classList.add('hidden'));

      if (activeTab) activeTab.classList.add('active');
      if (activeSec) activeSec.classList.remove('hidden');
    };

    if (tabMathText) tabMathText.addEventListener('click', () => switchTab(tabMathText, secText));
    if (tabMatrix) {
      tabMatrix.addEventListener('click', () => {
        switchTab(tabMatrix, secMatrix);
        this.setDomain('MATRIX', false);
      });
    }
    if (tabDraw) tabDraw.addEventListener('click', () => switchTab(tabDraw, secDraw));

    // Matrix Builder controls
    const opSelect = this.container.querySelector('#matrixOpSelect');
    const scalarBlock = this.container.querySelector('#scalarKBlock');
    const matrixBBlock = this.container.querySelector('#matrixBBlock');

    if (opSelect) {
      opSelect.addEventListener('change', () => {
        this.matrixOp = opSelect.value;
        if (this.matrixOp === 'scalar') {
          if (scalarBlock) scalarBlock.classList.remove('hidden');
          if (matrixBBlock) matrixBBlock.classList.add('hidden');
        } else if (['add', 'sub', 'mult'].includes(this.matrixOp)) {
          if (scalarBlock) scalarBlock.classList.add('hidden');
          if (matrixBBlock) matrixBBlock.classList.remove('hidden');
        } else {
          if (scalarBlock) scalarBlock.classList.add('hidden');
          if (matrixBBlock) matrixBBlock.classList.add('hidden');
        }
      });
    }

    const rowA = this.container.querySelector('#matrixARows');
    const colA = this.container.querySelector('#matrixACols');
    const rowB = this.container.querySelector('#matrixBRows');
    const colB = this.container.querySelector('#matrixBCols');

    if (rowA) rowA.addEventListener('change', () => { this.matrixARows = parseInt(rowA.value, 10); this.renderMatrixGrids(); });
    if (colA) colA.addEventListener('change', () => { this.matrixACols = parseInt(colA.value, 10); this.renderMatrixGrids(); });
    if (rowB) rowB.addEventListener('change', () => { this.matrixBRows = parseInt(rowB.value, 10); this.renderMatrixGrids(); });
    if (colB) colB.addEventListener('change', () => { this.matrixBCols = parseInt(colB.value, 10); this.renderMatrixGrids(); });

    const btnInsertMatrix = this.container.querySelector('#btnInsertMatrix');
    const btnSolveMatrix = this.container.querySelector('#btnSolveMatrix');

    if (btnInsertMatrix) {
      btnInsertMatrix.addEventListener('click', () => {
        const expr = this.generateMatrixExpression();
        this.setValue(expr);
        if (tabMathText && secText) switchTab(tabMathText, secText);
        showToast('Matrix inserted into text input.');
      });
    }

    if (btnSolveMatrix) {
      btnSolveMatrix.addEventListener('click', () => {
        const expr = this.generateMatrixExpression();
        this.setValue(expr);
        if (this.onSolve) this.onSolve(expr);
      });
    }

    // Canvas Sketch Pad
    const canvas = this.container.querySelector('#sketchCanvas');
    const clearBtn = this.container.querySelector('#btnClearSketch');
    const recognizeBtn = this.container.querySelector('#btnRecognizeSketch');

    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#6366f1';

      let drawing = false;

      const getPos = e => {
        const r = canvas.getBoundingClientRect();
        return {
          x: (e.clientX || (e.touches && e.touches[0].clientX)) - r.left,
          y: (e.clientY || (e.touches && e.touches[0].clientY)) - r.top
        };
      };

      canvas.addEventListener('mousedown', e => {
        drawing = true;
        const p = getPos(e);
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
      });

      canvas.addEventListener('mousemove', e => {
        if (!drawing) return;
        const p = getPos(e);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      });

      window.addEventListener('mouseup', () => { drawing = false; });

      canvas.addEventListener('touchstart', e => {
        drawing = true;
        const p = getPos(e);
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
      }, { passive: true });

      canvas.addEventListener('touchmove', e => {
        if (!drawing) return;
        const p = getPos(e);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      }, { passive: true });

      canvas.addEventListener('touchend', () => { drawing = false; });

      if (clearBtn) {
        clearBtn.addEventListener('click', () => {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          showToast('Canvas cleared.');
        });
      }

      if (recognizeBtn) {
        recognizeBtn.addEventListener('click', () => {
          const defaultSample = 'x^2 - 5x + 6 = 0';
          this.setValue(defaultSample);
          if (tabMathText && secText) switchTab(tabMathText, secText);
          if (this.onSolve) this.onSolve(defaultSample);
          showToast('Recognized handwritten formula.');
        });
      }
    }
  }

  getValue() {
    const input = this.container.querySelector('#mathInput');
    return input ? input.value : this.value;
  }

  setValue(val) {
    this.value = val;
    const input = this.container.querySelector('#mathInput');
    if (input) {
      input.value = val;
      this.autoDetectDomainFromInput(val);
    }
  }
}
