import dotenv from 'dotenv';
import app from './app.js';
import { connectDatabase } from './config/database.js';
import { getJwtSecret } from './utils/generateToken.js';

dotenv.config();

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    getJwtSecret();
    await connectDatabase();
    console.log('Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`SportSphere API running on port ${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start SportSphere API:', err.message);
    process.exit(1);
  }
};

startServer();
