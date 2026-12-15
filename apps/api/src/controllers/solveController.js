import { MathService } from '../services/mathService.js';

export const solveProblem = (req, res) => {
  try {
    const { problem } = req.body;
    if (!problem) {
      return res.status(400).json({ success: false, error: 'Problem expression is required' });
    }
    const result = MathService.processProblem(problem);
    res.json(result);
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
