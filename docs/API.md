# MathMaster AI REST API Documentation

Base URL: `http://localhost:5050`

---

## 1. Health Check
`GET /api/health`

### Response `200 OK`
```json
{
  "status": "ok",
  "service": "MathMaster AI REST API",
  "version": "1.0.0",
  "timestamp": "2026-08-14T00:00:00.000Z",
  "uptime": 12.45
}
```

---

## 2. Problem Presets
`GET /api/presets`

### Response `200 OK`
```json
{
  "success": true,
  "count": 7,
  "presets": [
    {
      "id": 1,
      "title": "Quadratic Equation",
      "category": "Algebra",
      "expr": "x^2 - 5x + 6 = 0"
    }
  ]
}
```

---

## 3. Solve Problem
`POST /api/solve`

### Request Body
```json
{
  "input": "x^2 - 5x + 6 = 0"
}
```

### Response `200 OK`
```json
{
  "success": true,
  "input": "x^2 - 5x + 6 = 0",
  "decomposition": {
    "domain": "QUADRATIC",
    "input": "x^2 - 5x + 6 = 0",
    "goal": "Solve quadratic equation step-by-step"
  },
  "verification": {
    "isVerified": true,
    "confidence": 0.99,
    "note": "Solution verified by API solver engine"
  },
  "educationalSummary": {
    "keyConcept": "Automated multi-agent resolution for QUADRATIC problem.",
    "tip": "Verify intermediate algebraic transformations."
  }
}
```

---

## 4. Agent Cluster Status
`GET /api/agents/status`

### Response `200 OK`
```json
{
  "agents": [
    { "id": "decomposer", "name": "Decomposer Agent", "status": "healthy" },
    { "id": "solver", "name": "Solver Agent", "status": "healthy" },
    { "id": "verifier", "name": "Verifier Agent", "status": "healthy" },
    { "id": "educator", "name": "Educator Agent", "status": "healthy" }
  ]
}
```
