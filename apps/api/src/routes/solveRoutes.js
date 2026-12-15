import { Router } from 'express';
import { solveProblem } from '../controllers/solveController.js';

const router = Router();
router.post('/', solveProblem);

export default router;
