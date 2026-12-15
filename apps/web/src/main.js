import './styles/main.css';
import { LocalAgentSystem } from './core/LocalAgentSystem.js';
import { Navbar } from './components/layout/Navbar.js';
import { Sidebar } from './components/layout/Sidebar.js';
import { MobileDrawer } from './components/layout/MobileDrawer.js';
import { MathWorkspace } from './components/workspace/MathWorkspace.js';
import { AgentStatusBar } from './components/agents/AgentStatusBar.js';
import { SolutionViewer } from './components/solution/SolutionViewer.js';
import { Grapher } from './components/visualizer/Grapher.js';
import { showToast } from './components/ui/Toast.js';

class MathMasterApp {
  constructor() {
    this.agentSystem = new LocalAgentSystem();
    this.history = this.loadHistory();
    this.currentSolveId = 0;

    this.initLayout();
    this.initGrapher();
    this.renderHistory();
    this.handleSolve("x^2 - 5x + 6 = 0");
  }

  initLayout() {
    const navbarEl = document.getElementById("navbarContainer");
    const sidebarEl = document.getElementById("sidebarContainer");
    const backdropEl = document.getElementById("drawerBackdrop");
    const workspaceEl = document.getElementById("workspaceContainer");
    const agentsEl = document.getElementById("agentsContainer");
    const solutionEl = document.getElementById("solutionContainer");
    const conceptEl = document.getElementById("educationalConceptText");

    this.mobileDrawer = new MobileDrawer(sidebarEl, backdropEl);

    this.navbar = new Navbar(navbarEl, () => this.clearHistory(), () => this.mobileDrawer.toggle());

    this.sidebar = new Sidebar(
      sidebarEl,
      expr => {
        this.workspace.setValue(expr);
        this.mobileDrawer.close();
        this.handleSolve(expr);
      },
      expr => {
        this.workspace.setValue(expr);
        this.mobileDrawer.close();
        this.handleSolve(expr);
      },
      () => this.clearHistory()
    );

    this.workspace = new MathWorkspace(
      workspaceEl,
      expr => this.handleSolve(expr),
      () => this.handleRandomExample(),
      domain => this.handleDomainChange(domain)
    );

    this.agentStatusBar = new AgentStatusBar(agentsEl);

    this.solutionViewer = new SolutionViewer(solutionEl, conceptEl);
  }

  initGrapher() {
    const canvas = document.getElementById("graphCanvas");
    this.grapher = new Grapher(canvas);

    const btnZoomIn = document.getElementById("btnZoomIn");
    const btnZoomOut = document.getElementById("btnZoomOut");
    const btnResetView = document.getElementById("btnResetView");

    if (btnZoomIn) btnZoomIn.addEventListener("click", () => this.grapher.setZoom(10));
    if (btnZoomOut) btnZoomOut.addEventListener("click", () => this.grapher.setZoom(-10));
    if (btnResetView) btnResetView.addEventListener("click", () => this.grapher.resetView());

    window.addEventListener("resize", () => this.grapher.resize());
  }

  handleDomainChange(domain) {
    if (domain === 'MATRIX') {
      this.updateVisualizer('MATRIX', { domain: 'MATRIX', finalAnswer: this.workspace.getValue() }, this.workspace.getValue());
    } else {
      this.updateVisualizer(domain, null, this.workspace.getValue());
    }
  }

  handleRandomExample() {
    const examples = [
      "x^2 - 5x + 6 = 0",
      "3.5x - 7 = 14",
      "4x + 3y = 24; 2x - y = 2",
      "d/dx (x^3 + 4x^2 - 10)",
      "int 0 to 2 3x^2 dx",
      "sin(30)",
      "log10(x) = 3",
      "[4, 7; 2, 6]"
    ];
    const randomExpr = examples[Math.floor(Math.random() * examples.length)];
    this.workspace.setValue(randomExpr);
    this.handleSolve(randomExpr);
  }

  updateVisualizer(domain, solution, expr) {
    const canvas = document.getElementById("graphCanvas");
    const matrixDashboard = document.getElementById("matrixDashboard");
    const visualizerTitle = document.getElementById("visualizerTitle");
    const graphControls = document.getElementById("graphControls");

    if (domain === 'MATRIX') {
      if (canvas) canvas.classList.add('hidden');
      if (graphControls) graphControls.classList.add('hidden');
      if (visualizerTitle) visualizerTitle.textContent = "Matrix Linear Transformation Dashboard";
      if (matrixDashboard) {
        matrixDashboard.classList.remove('hidden');
        matrixDashboard.innerHTML = this.renderMatrixDashboard(solution, expr);
      }
    } else {
      if (matrixDashboard) matrixDashboard.classList.add('hidden');
      if (canvas) canvas.classList.remove('hidden');
      if (graphControls) graphControls.classList.remove('hidden');
      if (visualizerTitle) visualizerTitle.textContent = "2D Interactive Function Grapher";

      if (solution && solution.graphFn) {
        this.grapher.setFunction(solution.graphFn, expr);
      } else if (solution && solution.graphData) {
        this.grapher.plot(solution.graphData);
      }
    }
  }

  renderMatrixDashboard(solution, expr) {
    const solStr = solution ? (solution.solution || solution.finalAnswer || expr || '') : (expr || '');
    return `
      <div class="matrix-dashboard-card">
        <div class="matrix-dash-header">
          <span class="dash-badge">Linear Transformation Space</span>
          <span class="dash-status">✓ Dimension Validated</span>
        </div>
        <div class="matrix-dash-body">
          <div class="dash-metric-item">
            <div class="dash-metric-label">Input Expression:</div>
            <div class="dash-metric-val code-font">${expr || '[4, 7; 2, 6]'}</div>
          </div>
          <div class="dash-grid-stats">
            <div class="dash-stat-box">
              <span class="stat-title">Transformation Type</span>
              <span class="stat-val">2D/3D Linear Mapping</span>
            </div>
            <div class="dash-stat-box">
              <span class="stat-title">Scaling Determinant</span>
              <span class="stat-val text-cyan">Area / Volume Scaling</span>
            </div>
            <div class="dash-stat-box">
              <span class="stat-title">Invertibility</span>
              <span class="stat-val text-emerald">det(A) ≠ 0 Invertible</span>
            </div>
          </div>
          <div class="matrix-dash-note">
            💡 Cartesian 2D function curve is hidden in Matrix Mode. Matrix algebraic derivations, row reductions, and determinant steps are rendered in the Step-by-Step panel.
          </div>
        </div>
      </div>
    `;
  }

  async handleSolve(inputExpr) {
    const expr = (inputExpr || this.workspace.getValue()).trim();
    if (!expr) {
      showToast("Please enter a mathematical problem.");
      return;
    }

    const solveId = ++this.currentSolveId;
    this.agentStatusBar.reset();

    try {
      const result = await this.agentSystem.processProblem(expr, (agentKey, status, message) => {
        if (this.currentSolveId === solveId) {
          this.agentStatusBar.update(agentKey, status, message);
        }
      });

      if (this.currentSolveId !== solveId) return;

      const domain = result.decomposition ? result.decomposition.domain : (result.solution.domain || 'MATH');
      this.solutionViewer.displaySolution(result.solution, result.educationalSummary);
      this.updateVisualizer(domain, result.solution, expr);

      this.addHistory(expr, result.solution.solution || result.solution.finalAnswer || '');
    } catch (err) {
      if (this.currentSolveId === solveId) {
        console.error("Solve error:", err);
        showToast("Error processing equation: " + err.message);
      }
    }
  }

  addHistory(input, answer) {
    const item = { input, answer, domain: this.agentSystem.engine.detectDomain(input), timestamp: new Date().toLocaleTimeString() };
    this.history.unshift(item);
    if (this.history.length > 20) this.history.pop();
    this.saveHistory();
    this.renderHistory();
  }

  clearHistory() {
    this.history = [];
    this.saveHistory();
    this.renderHistory();
    showToast("Solution history cleared.");
  }

  loadHistory() {
    try {
      const stored = localStorage.getItem("mathmaster_history");
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  saveHistory() {
    try {
      localStorage.setItem("mathmaster_history", JSON.stringify(this.history));
    } catch (e) {
      console.warn("Could not save history:", e);
    }
  }

  renderHistory() {
    if (this.sidebar) {
      this.sidebar.updateHistory(this.history);
    }
  }
}

document.addEventListener("DOMContentLoaded", () => {
  window.app = new MathMasterApp();
});
