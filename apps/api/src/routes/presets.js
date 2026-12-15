import { Router } from 'express';

const router = Router();

const presets = [
  { id: 1, title: 'Quadratic Equation', category: 'Algebra', expr: 'x^2 - 5x + 6 = 0' },
  { id: 2, title: 'Linear Equation', category: 'Algebra', expr: '2x + 8 = 20' },
  { id: 3, title: '2D Linear System', category: 'Systems', expr: '2x + y = 5; x - y = 1' },
  { id: 4, title: 'Polynomial Derivative', category: 'Calculus', expr: 'd/dx (x^3 + 4x^2 - 10)' },
  { id: 5, title: 'Indefinite Integral', category: 'Calculus', expr: 'int (2x + 5) dx' },
  { id: 6, title: 'Trigonometry Sin(30°)', category: 'Trig', expr: 'sin(30)' },
  { id: 7, title: '2x2 Matrix Determinant', category: 'Matrix', expr: '[4, 7; 2, 6]' }
];

router.get('/', (req, res) => {
  res.json({
    success: true,
    count: presets.length,
    presets
  });
});

export default router;
