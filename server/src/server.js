import 'dotenv/config';
import { buildApp } from './app.js';
import { connectDB } from './config/db.js';

const PORT = Number(process.env.PORT) || 5000;

async function start() {
  try {
    await connectDB(process.env.MONGO_URI);
    buildApp().listen(PORT, () => {
      console.log(`API listening on http://localhost:${PORT}/api/health`);
    });
  } catch (error) {
    console.error('Could not start the server:', error.message);
    process.exit(1);
  }
}

start();
