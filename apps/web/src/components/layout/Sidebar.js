export class Sidebar {
  constructor(containerEl, onSelectPreset, onSelectHistory, onClearHistory) {
    this.container = containerEl;
    this.onSelectPreset = onSelectPreset;
    this.onSelectHistory = onSelectHistory;
    this.onClearHistory = onClearHistory;
    this.historyItems = [];

    this.render();
  }

  render() {
    if (!this.container) return;

    this.container.innerHTML = `
      <div class="sidebar-header">
        <span class="sidebar-title">Problem Presets</span>
      </div>
      <div class="preset-list">
        <button class="preset-btn" data-expr="x^2 - 5x + 6 = 0">Quadratic Equation</button>
        <button class="preset-btn" data-expr="3.5x - 7 = 14">Linear Equation</button>
        <button class="preset-btn" data-expr="4x + 3y = 24; 2x - y = 2">2D Linear System</button>
        <button class="preset-btn" data-expr="d/dx (x^3 + 4x^2 - 10)">Polynomial Derivative</button>
        <button class="preset-btn" data-expr="int 0 to 2 3x^2 dx">Definite Integral</button>
        <button class="preset-btn" data-expr="int (2x + 5) dx">Indefinite Integral</button>
        <button class="preset-btn" data-expr="x^2 + y^2 = 25">Implicit Differentiation</button>
        <button class="preset-btn" data-expr="log10(x) = 3">Logarithmic Equation</button>
        <button class="preset-btn" data-expr="sin(30)">Trig Sin(30°)</button>
        <button class="preset-btn" data-expr="[4, 7; 2, 6]">2x2 Matrix Analysis</button>
      </div>

      <div class="sidebar-header" style="margin-top: 1.5rem;">
        <span class="sidebar-title">History</span>
        <button id="btnClearHistory" class="btn-text">Clear</button>
      </div>
      <div id="historyList" class="history-list">
        <div class="empty-history">No history yet</div>
      </div>
    `;

    this.bindEvents();
  }

  bindEvents() {
    this.container.querySelectorAll('.preset-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const expr = btn.getAttribute('data-expr');
        if (this.onSelectPreset) this.onSelectPreset(expr);
      });
    });

    const clearBtn = this.container.querySelector('#btnClearHistory');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        if (this.onClearHistory) this.onClearHistory();
      });
    }
  }

  updateHistory(items) {
    this.historyItems = items || [];
    const historyListEl = this.container.querySelector('#historyList');
    if (!historyListEl) return;

    if (this.historyItems.length === 0) {
      historyListEl.innerHTML = `<div class="empty-history">No history yet</div>`;
      return;
    }

    historyListEl.innerHTML = this.historyItems.map((item, idx) => `
      <div class="history-item" data-idx="${idx}">
        <div class="history-expr">${item.input}</div>
        <div class="history-domain">${item.domain}</div>
      </div>
    `).join('');

    historyListEl.querySelectorAll('.history-item').forEach(itemEl => {
      itemEl.addEventListener('click', () => {
        const idx = parseInt(itemEl.getAttribute('data-idx'));
        const item = this.historyItems[idx];
        if (item && this.onSelectHistory) this.onSelectHistory(item.input);
      });
    });
  }
}
