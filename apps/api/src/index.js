import express from 'express';
import cors from 'cors';
import { config } from './config/env.js';
import solveRoutes from './routes/solveRoutes.js';
import agentsRoutes from './routes/agents.js';
import presetsRoutes from './routes/presets.js';

const app = express();

app.use(cors({ origin: config.corsOrigin }));
app.use(express.json());

app.use('/api/solve', solveRoutes);
app.use('/api/agents', agentsRoutes);
app.use('/api/presets', presetsRoutes);

app.get('/', (req, res) => {
  res.json({
    name: 'MathMaster AI Multi-Agent API',
    status: 'online',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      solve: 'POST /api/solve',
      agents: 'GET /api/agents/status',
      presets: 'GET /api/presets'
    },
    webAppUrl: 'http://localhost:5173'
  });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'MathMaster Express API', timestamp: new Date().toISOString() });
});

app.listen(config.port, () => {
  console.log(`[MathMaster API] Server running on http://localhost:${config.port}`);
});
