import { Router } from 'express';

const router = Router();

router.get('/status', (req, res) => {
  res.json({
    agents: [
      { id: 'decomposer', name: 'Decomposer Agent', role: 'Problem Structure & Domain Identification', status: 'healthy' },
      { id: 'solver', name: 'Solver Agent', role: 'Symbolic & Numerical Math Transformation', status: 'healthy' },
      { id: 'verifier', name: 'Verifier Agent', role: 'Backward Substitution & Mathematical Proof', status: 'healthy' },
      { id: 'educator', name: 'Educator Agent', role: 'Pedagogical Step Summaries & Visualization Data', status: 'healthy' }
    ]
  });
});

export default router;
