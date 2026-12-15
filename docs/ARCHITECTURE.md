# MathMaster AI Architectural Overview

MathMaster AI is engineered as a high-performance, **100% Local Multi-Agent Mathematical Solver & Educational Platform** operating across a clean monorepo structure.

```mermaid
graph TD
    Client["Vite Web Application (apps/web)"]
    DOM["DOM & Virtual Math Keyboard"]
    CanvasPad["Canvas Drawing Recognition Pad"]
    AgentSys["Local Multi-Agent System (apps/web/src/agents)"]
    MathEngine["Symbolic & Numeric Math Engine"]
    Grapher["HTML5 Canvas 2D Function Grapher"]
    KaTeX["KaTeX Renderer"]
    RestAPI["Express REST API (apps/api)"]

    Client --> DOM
    Client --> CanvasPad
    DOM --> AgentSys
    CanvasPad --> AgentSys
    AgentSys -->|Deconstruct, Solve, Verify, Educate| MathEngine
    AgentSys --> Grapher
    AgentSys --> KaTeX
    Client -.->|Optional REST Integration| RestAPI
```

## Core Components

### 1. Multi-Agent Pipeline (`apps/web/src/agents/LocalAgentSystem.js`)
- **🧩 Decomposer Agent**: Classifies the problem into specific mathematical domains (Algebra, Calculus, Linear Systems, Trigonometry, Matrices) and deconstructs variable bounds.
- **⚙️ Solver Agent**: Applies step-by-step symbolic transformations, polynomial rules, differentiation/integration, matrix determinants, and arithmetic operations.
- **🛡️ Verifier Agent**: Conducts reverse substitution and discriminant checks ($\Delta = b^2 - 4ac$) to guarantee 100% mathematical accuracy before output rendering.
- **🎓 Educator Agent**: Generates contextual pedagogical concepts, tips, and explanations tailored to the problem domain.

### 2. 2D Interactive Function Grapher (`apps/web/src/components/Grapher.js`)
- Renders dynamic Cartesian coordinate systems with responsive grids.
- Plots parabolas ($a x^2 + b x + c$), linear functions ($m x + b$), 2D linear system intersections, cubic polynomial derivatives, and trigonometric waves.
- Supports smooth viewport zoom ($\pm$) and camera resetting.

### 3. Dual Input Workspace (`apps/web/src/components/CanvasPad.js`)
- **Text & Keyboard**: Virtual math keyboard for high-precision math notation insertion (`x`, `y`, `x²`, `∫`, `d/dx`, `√`, `sin`, `cos`, `tan`, `π`).
- **Draw Sketch Mode**: HTML5 Canvas drawing pad supporting touch and mouse handwritten math recognition.

### 4. Express REST API (`apps/api/src/server.js`)
- Provides backend microservices (`/api/health`, `/api/solve`, `/api/presets`, `/api/agents/status`) for external client consumption.
