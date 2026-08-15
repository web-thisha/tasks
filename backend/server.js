import app from './src/app.js';

const PORT = process.env.PORT || 5000;
const HOST = '0.0.0.0';

app.listen(PORT, HOST, () => {
  console.log(`=========================================`);
  console.log(`🚀 Task Tracker API Server is active!`);
  console.log(`📡 URL: http://localhost:${PORT}`);
  console.log(`📡 URL (IPv4): http://127.0.0.1:${PORT}`);
  console.log(`🎯 Health check: http://localhost:${PORT}/api/health`);
  console.log(`📋 Tasks API: http://localhost:${PORT}/api/tasks`);
  console.log(`=========================================`);
});
