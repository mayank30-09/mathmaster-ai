> Original project guide retained for reference. Historical claims and local artifact references have not been independently verified.

# MathMaster AI 🧮✨
> **A Production-Grade, Autonomous Multi-Agent Mathematical Problem Solver & Dynamic 2D Visualizer**

[![CI / E2E Testing](https://img.shields.io/badge/Playwright%20E2E-100%25%20Passing-brightgreen.svg)](https://playwright.dev/)
[![Python Engine](https://img.shields.io/badge/Pytest%20Suite-100%25%20Passing-success.svg)](https://pytest.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Zero API Dependency](https://img.shields.io/badge/API%20Dependency-0%25%20Local%20Engine-purple.svg)](#architecture)

---

## 📖 Table of Contents
- [Overview & Vision](#-overview--vision)
- [Key Features](#-key-features)
- [Multi-Agent Architecture](#-multi-agent-architecture)
- [Comprehensive Mathematical Solvers](#-comprehensive-mathematical-solvers)
- [Interactive UI & Visualization](#-interactive-ui--visualization)
- [Project Structure](#-project-structure)
- [Technology Stack](#-technology-stack)
- [Getting Started](#-getting-started)
- [Testing & Quality Assurance](#-testing--quality-assurance)
- [Detailed Project Working & Concept Guide](#-detailed-project-working--concept-guide)
- [License](#-license)

---

## 🌟 Overview & Vision

**MathMaster AI** is an advanced mathematical computing environment engineered to bridge the gap between computational algebra systems and interactive visual learning. 

Unlike conventional calculator apps that rely on external, rate-limited, paid AI APIs (e.g., OpenAI or Claude), **MathMaster AI** operates with **100% local, high-precision symbolic and numerical engines** (`nerdamer`, `math.js`, and Python `sympy`). It uses a **4-stage Autonomous Multi-Agent Pipeline** to parse, solve, verify, and generate step-by-step educational explanations in real-time.

```mermaid
flowchart LR
    User([User Input: Text, Matrix, or Canvas Draw]) --> AgentSystem[Multi-Agent Pipeline]
    
    subgraph Pipeline [Autonomous Multi-Agent Collaboration]
        Agent1[1. Input Parser Agent] --> Agent2[2. Computation & Solver Agent]
        Agent2 --> Agent3[3. Formal Verification Agent]
        Agent3 --> Agent4[4. Educator & Explainer Agent]
    end
    
    AgentSystem --> Pipeline
    Pipeline --> KaTeXOutput[KaTeX Rendered Step-by-Step Solution]
    Pipeline --> GrapherOutput[Interactive 2D Canvas Grapher]
    Pipeline --> HistoryStore[Solution History & Clipboard]
```

---

## 🚀 Key Features

- 🤖 **4-Stage Multi-Agent System**:
  - **Deconstruct & Classify**: Automatically infers mathematical domain, variables, and parameters.
  - **Compute & Solve**: Applies exact analytical formulas and symbolic calculus.
  - **Cross-Verify**: Checks constraints, domains, roots, and discriminants.
  - **Pedagogical Explanation**: Generates detailed, step-by-step LaTeX derivations using standard rules.
- 📐 **Comprehensive Solver Suite**: Linear equations, 2D systems, quadratic equations, cubic/quartic polynomials, derivatives (1st & higher order), definite/indefinite integrals, implicit differentiation, trigonometry, logarithms, and arbitrary-dimension matrix operations.
- 📊 **Dynamic 2D HTML5 Canvas Grapher**: Real-time Cartesian coordinate plotting with smooth mouse drag panning, scroll/button zooming, grid auto-scaling, origin centering, and axis tracking.
- 🧱 **Interactive Matrix Builder**: Dynamic grid builder for arbitrary dimensions ($1 \times 1$ to $4 \times 4$), scalar factor controls, binary matrix operations ($A + B$, $A - B$, $A \times B$), and 1-click execution.
- ✏️ **Canvas Draw & Sketch Pad**: Smooth freehand handwriting canvas with variable brush sizing, color selection, undo/clear actions, and math workspace insertion.
- ⌨️ **Virtual Math Keyboard**: Quick-insert buttons for common operators, fractions, superscripts ($x^2, x^n$), calculus symbols ($\int, \frac{d}{dx}$), trig functions, and matrix brackets.
- 🌓 **Adaptive Responsive Theme**: Sleek dark and light glassmorphic modes with full touch-friendly responsiveness across desktop, tablet, and mobile devices.
- 💯 **Zero-Mock, Zero-API Dependency**: Complete client-side offline execution without subscription keys, latency delays, or privacy concerns.

---

## 🤖 Multi-Agent Architecture

The core solving engine is coordinated by the **Local Agent System** (`apps/web/src/agents/LocalAgentSystem.js`):

| Agent | Responsibility | Core Operations |
| :--- | :--- | :--- |
| **1. Input Parser Agent** | Input Normalization & Domain Detection | Strips redundant whitespace, converts unicode exponents (`x²` $\to$ `x^2`), normalizes trigonometric notation, and classifies problem into 1 of 11 distinct domains. |
| **2. Computation & Solver Agent** | Exact Symbolic & Numerical Solving | Invokes specialized solver modules (`LocalMathEngine.js` / `solver.py`) using algebraic algorithms, differentiation rules, integration tables, and matrix linear algebra. |
| **3. Formal Verification Agent** | Mathematical Sanity & Constraint Validation | Verifies roots against original equations, detects extraneous logarithmic arguments ($u(x) \le 0$), validates matrix dimensions, and flags singular matrices ($\det(A)=0$). |
| **4. Educator & Explainer Agent** | Step-by-Step Pedagogical Structuring | Formulates clean KaTeX LaTeX steps with rule names (Power Rule, Product Rule, Chain Rule, Cramer's Rule, Fundamental Theorem of Calculus). |

---

## 🧮 Comprehensive Mathematical Solvers

### 1. Linear Equation Solver
- **Single-Variable Equations**: Solves arbitrary linear equations (e.g., `3x - 6 = 9` $\implies x = 5$, `2x + 8 = 20` $\implies x = 6$).
- **Two-Variable Slope-Intercept Isolation**: Automatically isolates dependent variables into $y = mx + b$ (e.g., `2x + 3y = 12` $\implies y = 4 - \frac{2x}{3}$, slope $m = -2/3$, y-intercept $(0, 4)$).
- **2D Simultaneous Linear Systems**: Solves $2 \times 2$ systems (e.g., `x + y = 4; x - y = 2` $\implies x = 3, y = 1$) via Cramer's rule determinant method ($D, D_x, D_y$).
- **Inconsistent & Dependent Systems**: Identifies parallel lines (No Solution) and coincident lines (Infinite Solutions).

### 2. Quadratic Equation Solver
- **Standard Form**: $ax^2 + bx + c = 0$.
- **Exact Factoring**: Produces factored form $(x - r_1)(x - r_2) = 0$ for rational roots.
- **Discriminant Analysis**: Computes $\Delta = b^2 - 4ac$:
  - $\Delta > 0 \implies$ Two distinct real roots.
  - $\Delta = 0 \implies$ One repeated real root.
  - $\Delta < 0 \implies$ Two complex conjugate roots ($x = r \pm di$).
- **Degenerate $a=0$ Guard**: Gracefully detects and solves as a linear equation.

### 3. Derivative & Calculus Solver
- **1st & Higher-Order Derivatives**: Evaluates $f'(x), f''(x), \dots, f^{(n)}(x)$ (e.g., `d^2/dx^2 (x^4)` $\implies 12x^2$).
- **Rule Categorization**: Power Rule, Product Rule ($u'v + uv'$), Quotient Rule ($\frac{u'v - uv'}{v^2}$), and Chain Rule ($f'(g(x))g'(x)$).
- **Trigonometric & Exponential Derivatives**: `d/dx (sin(x) * e^x)`, `d/dx (ln(x^2 + 1))`.

### 4. Polynomial Equation Solver
- **Arbitrary Degree ($n \ge 1$)**: Solves quadratic, cubic, quartic, and higher-order polynomials.
- **Examples**: `x^3 - 6x^2 + 11x - 6 = 0` $\implies x \in \{1, 2, 3\}$, `x^4 - 5x^2 + 4 = 0` $\implies x \in \{-2, -1, 1, 2\}$.

### 5. Definite & Indefinite Integral Solver
- **Definite Integrals**: Evaluates $\int_a^b f(x) dx$ using the Fundamental Theorem of Calculus $F(b) - F(a)$ (e.g., `int 0 to 2 3x^2 dx` $\implies 8$, `\int_0^1 e^x dx` $\implies 1.7183$).
- **Strict Constant Handling**: **Never appends $+C$ to definite integrals**; appends $+C$ exclusively to indefinite integrals.
- **Integration Techniques**: Power rule, exponential rule, reciprocal $\frac{1}{x} \to \ln|x|$, trig rules, substitution, and integration by parts.

### 6. Implicit Differentiation Solver
- **Multivariable Relations**: Differentiates equations containing both $x$ and $y$ (e.g., $x^2 + y^2 = 25$, $x^2 + 2xy + y^2 = 1$).
- **Implicit Function Theorem**: Computes $\frac{dy}{dx} = -\frac{\partial F/\partial x}{\partial F/\partial y}$ with explicit term-by-term chain rule working.

### 7. Trigonometry Solver
- **Functions Supported**: `sin`, `cos`, `tan`, `sec`, `csc`, `cot`.
- **Inverse Trig**: `asin`, `acos`, `atan` (e.g., `asin(0.5)` $\implies 30^\circ = \frac{\pi}{6}\text{ rad}$).
- **Degree & Radian Modes**: Handles expressions like `sin(30°)`, `cos(60°)`, `tan(45°)`.

### 8. Logarithmic Equation Solver
- **Bases Supported**: Natural log `ln`, common log `log10`, binary log `log2`, and arbitrary bases $\log_b(x)$.
- **Domain Verification**: Enforces $u(x) > 0$ to reject extraneous invalid roots.
- **Exponential Conversion**: Solves $\log_b(A) = C \iff A = b^C$.

### 9. Matrix Algebra & Linear System Solver
- **Supported Operations**: Determinant ($\det(A)$), Matrix Inverse ($A^{-1}$), Transpose ($A^T$), Trace ($\operatorname{tr}(A)$), Addition ($A + B$), Subtraction ($A - B$), Matrix Multiplication ($A \times B$), Scalar Multiplication ($k \cdot A$).
- **Robust Error Handling**: Dimension mismatch warnings and singular matrix detection ($\det(A) = 0$).

---

## 🎨 Interactive UI & Visualization

```
+-------------------------------------------------------------------------------+
| MathMaster AI                          [Theme Toggle] [GitHub] [Status: Ready]|
+------------------------------------+------------------------------------------+
|  [Math Text] [Matrix] [Draw Sketch]|               2D GRAPHER                 |
| +--------------------------------+ | +--------------------------------------+ |
| | Input: \int 3x^2 dx            | | |               |                      | |
| |                                | | |               |   /                  | |
| +--------------------------------+ | | |         ------+--/--------         | |
| | [Solve Equation] [Clear Input] | | | |               | /                  | |
| +--------------------------------+ | | |               |/                   | |
| | Virtual Keyboard Shortcuts     | | | +--------------------------------------+ |
| | [sin] [cos] [d/dx] [int] [det] | | | [Zoom +] [Zoom -] [Reset] [Pan: Active]| |
| +--------------------------------+ | +------------------------------------------+
|            AGENT SOLUTION          |             SOLUTION HISTORY             |
|  * Verified by Verification Agent  |  * 3x - 6 = 9 -> x = 5                   |
|  * Step 1: Identify integrand f(x) |  * x^2 - 5x + 6 = 0 -> x = {2, 3}        |
|  * Step 2: Apply Power Rule        |  * [Clear History]                       |
|  * Result: x^3 + C                 |                                          |
+------------------------------------+------------------------------------------+
```

---

## 📁 Project Structure

```
mathmaster-ai/
├── apps/
│   ├── web/                         # Frontend Single-Page Application (Vite + Vanilla JS)
│   │   ├── src/
│   │   │   ├── agents/              # Multi-Agent Pipeline (LocalAgentSystem.js)
│   │   │   ├── components/          # UI Components (Workspace, Grapher, CanvasPad, etc.)
│   │   │   │   ├── agents/          # Agent Status Visualization
│   │   │   │   ├── layout/          # Navbar, Sidebar, Presets
│   │   │   │   ├── solution/        # KaTeX Solution & Step Formatter
│   │   │   │   ├── ui/              # Virtual Keyboard, Toast Notification
│   │   │   │   ├── visualizer/      # HTML5 Canvas 2D Grapher
│   │   │   │   └── workspace/       # MathWorkspace, MatrixBuilder, CanvasPad
│   │   │   ├── core/                # LocalMathEngine.js (All 9 mathematical solvers)
│   │   │   ├── styles/              # main.css (Dark/Light glassmorphism)
│   │   │   └── main.js              # Application entrypoint & dependency bootstrap
│   │   ├── tests/                   # Playwright E2E Browser Test Suite (54 tests)
│   │   ├── package.json
│   │   └── vite.config.js
│   │
│   └── api/                         # Backend Microservice (Express REST API)
│       ├── src/                     # Express Routes, Controllers, Middleware
│       └── package.json
│
├── packages/
│   └── math_engine/                 # Python Backend Mathematical Engine
│       ├── solver.py                # Sympy-based mathematical solver
│       └── test_solver.py           # Pytest test suite
│
├── docs/
│   ├── ARCHITECTURE.md              # System Architecture & Component Interactions
│   ├── API.md                       # REST API Documentation
│   └── PROJECT_OVERVIEW_AND_IDEA.md # Deep-dive into project philosophy & working
│
├── package.json                     # Monorepo Root Script Runner
└── README.md                        # Master Project Documentation
```

---

## 💻 Technology Stack

| Domain | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend Framework** | Vanilla ES6+ & Vite | Ultra-fast bundling, zero framework overhead, modular components |
| **Mathematics Engine** | `math.js` & `nerdamer` | Client-side symbolic algebra, calculus, matrices, and evaluations |
| **Equation Typesetting**| `KaTeX` | High-performance, accessible mathematical typography |
| **Visualizer** | HTML5 Canvas 2D API | Custom interactive graph plotting and freehand sketch pad |
| **Backend API** | Node.js & Express | Lightweight microservice for external API integration |
| **Python Engine** | Python 3.14 & `sympy` | Symbolic mathematical verification and advanced algebra |
| **Testing & QA** | Playwright & Pytest | Full multi-device E2E browser automation and unit testing |

---

## 🛠️ Getting Started

### Prerequisites
- **Node.js**: `v18.0.0` or higher
- **npm**: `v9.0.0` or higher
- **Python**: `v3.10+` (optional, for backend pytest suite)

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/your-username/mathmaster-ai.git
   cd mathmaster-ai
   ```

2. **Install frontend dependencies**:
   ```bash
   npm --prefix apps/web install
   ```

3. **Install backend dependencies** *(optional)*:
   ```bash
   npm --prefix apps/api install
   ```

### Running the Application

- **Start the Web Application (Recommended)**:
  ```bash
  npm run dev
  # or
  npm --prefix apps/web run dev
  ```
  Open your browser and navigate to: `http://localhost:3050`

- **Build Production Bundle**:
  ```bash
  npm --prefix apps/web run build
  npm --prefix apps/web run preview
  ```

---

## 🧪 Testing & Quality Assurance

MathMaster AI maintains a **100% test pass rate** verified through automated browser testing and unit test suites:

### 1. Run Playwright Browser E2E Tests
Runs 54 multi-device end-to-end tests across **Desktop Chrome** and **Mobile Chrome (Pixel 5)**:
```bash
npm --prefix apps/web run test:e2e
```

### 2. Run Python Math Engine Unit Tests
```bash
python -m pytest packages/math_engine/test_solver.py
```

### Test Coverage Highlights
- ✅ **Linear & 2D Systems**: `3x - 6 = 9`, `2x + 3y = 12`, `x + y = 4; x - y = 2`
- ✅ **Quadratic Equations**: Two real roots, repeated roots, complex conjugate roots ($x^2 + 9 = 0$)
- ✅ **Calculus & Derivatives**: Power, product, chain rules, and second derivatives ($d^2/dx^2(x^4)$)
- ✅ **Polynomial Equations**: Cubic ($x^3 - 6x^2 + 11x - 6 = 0$) and quartic equations
- ✅ **Definite Integrals**: `int 0 to 2 3x^2 dx = 8`, `\int_0^1 e^x dx = 1.7183` (verified no `+C`)
- ✅ **Implicit Differentiation**: Circle equation $x^2 + y^2 = 25$, product terms $x^2 + 2xy + y^2 = 1$
- ✅ **Trigonometry**: `sin(30°) = 0.5`, `cos(60°) = 0.5`, `tan(45°) = 1`, `asin(0.5) = 30°`
- ✅ **Logarithmic Equations**: `log10(x) = 3`, `log2(x+3) = 4`, `ln(e^3) = 3`
- ✅ **Matrix Operations**: Determinants, inverses, transpose, additions, scalar and rectangular multiplications, dimension mismatch and singular matrix errors
- ✅ **UI Controls & Interactivity**: Theme toggle, history store, 2D grapher zoom/pan, matrix builder

---

## 📚 Detailed Project Working & Concept Guide

For an in-depth breakdown of the underlying philosophy, mathematical algorithms, multi-agent pipeline state machine, and future architectural roadmap, please read the complete companion guide:
👉 **[PROJECT_OVERVIEW_AND_IDEA.md](docs/PROJECT_OVERVIEW_AND_IDEA.md)**

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.
