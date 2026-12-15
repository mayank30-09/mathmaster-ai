import { showToast } from '../ui/Toast.js';

export class Navbar {
  constructor(containerElement, onClearHistory, onToggleDrawer) {
    this.container = containerElement;
    this.onClearHistory = onClearHistory;
    this.onToggleDrawer = onToggleDrawer;
    this.render();
    this.bindEvents();
  }

  render() {
    this.container.innerHTML = `
      <div style="display: flex; align-items: center; gap: 0.75rem;">
        <button class="mobile-hamburger-btn" id="btnMobileDrawer" aria-label="Toggle Presets Menu">
          ☰
        </button>
        <div class="brand">
          <div class="brand-icon">∑</div>
          <span class="brand-text">MathMaster AI</span>
        </div>
      </div>

      <div class="badge-local">
        <span>100% Offline & Local Engine</span>
      </div>

      <div class="nav-actions">
        <button class="nav-btn" id="btnThemeToggle">
          <span id="themeIcon">🌙</span> <span id="themeText">Dark Theme</span>
        </button>
        <button class="nav-btn" id="btnClearHistory">
          <span>🗑️</span> Clear History
        </button>
      </div>
    `;
  }

  bindEvents() {
    const btnThemeToggle = this.container.querySelector("#btnThemeToggle");
    const btnClearHistory = this.container.querySelector("#btnClearHistory");
    const btnMobileDrawer = this.container.querySelector("#btnMobileDrawer");

    if (btnThemeToggle) {
      btnThemeToggle.addEventListener("click", () => {
        document.body.classList.toggle("light-theme");
        const isLight = document.body.classList.contains("light-theme");
        const icon = document.getElementById("themeIcon");
        const text = document.getElementById("themeText");
        if (icon) icon.textContent = isLight ? "☀️" : "🌙";
        if (text) text.textContent = isLight ? "Light Theme" : "Dark Theme";
        showToast(`Switched to ${isLight ? 'Light' : 'Dark'} theme`);
      });
    }

    if (btnClearHistory && this.onClearHistory) {
      btnClearHistory.addEventListener("click", () => this.onClearHistory());
    }

    if (btnMobileDrawer && this.onToggleDrawer) {
      btnMobileDrawer.addEventListener("click", () => this.onToggleDrawer());
    }
  }
}
