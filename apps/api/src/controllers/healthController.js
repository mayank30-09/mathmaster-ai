export const getHealth = (req, res) => {
  res.json({
    status: 'ok',
    service: 'MathMaster AI REST API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
};
