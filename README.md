# MathMaster AI

MathMaster AI is a math workspace with a browser client, an Express API and a separate Python solver module.

## Implemented components

- Browser workspace, solution viewer and graphing components.
- Local math and agent coordination modules.
- API routes for solving, presets and agent status.
- A Python math solver with tests.

## Structure

~~~text
apps/web/             Vite browser client
apps/api/             Express API
packages/math_engine/ Python solver
docs/                 Architecture and API notes
~~~

## Setup

Install Node.js and npm, then install dependencies for the web and API applications.

~~~sh
npm --prefix apps/web ci
npm --prefix apps/api ci
npm run dev
~~~

To run the API separately use npm run start. The API port is configurable through PORT.

## Validation

~~~sh
npm run build
npm test
~~~

The browser tests use Playwright and require its browser binaries. The Python solver uses SymPy. Install SymPy and pytest in a virtual environment, then run python -m pytest packages/math_engine/test_solver.py.

## Status and limitations

The browser and API contain separate solver-related components. Supported expressions depend on the implementation. Full browser behavior was not verified during migration. The original guide is retained in [PROJECT_GUIDE.md](PROJECT_GUIDE.md).
