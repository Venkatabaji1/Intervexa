import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BACKEND_DIR = path.resolve(__dirname, '..', '..');
const ROOT_DIR = path.resolve(BACKEND_DIR, '..');

// Load .env from backend-node or project root
dotenv.config({ path: path.join(BACKEND_DIR, '.env') });
dotenv.config({ path: path.join(ROOT_DIR, '.env') });
dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || '5000', 10),
  nodeEnv: process.env.NODE_ENV || process.env.FLASK_ENV || 'development',
  mongoUri: process.env.MONGO_URI || '',
  dbName: process.env.DB_NAME || 'intervexa',
  jwtSecret: process.env.JWT_SECRET_KEY || 'intervexa_jwt_dev_key_change_in_prod',
  jwtExpiresIn: `${process.env.JWT_ACCESS_TOKEN_EXPIRES_HOURS || 24}h`,
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  uploadFolder: path.join(BACKEND_DIR, process.env.UPLOAD_FOLDER || 'uploads'),
  maxFileSize: parseInt(process.env.MAX_CONTENT_LENGTH || '5242880', 10),
};

export default config;
