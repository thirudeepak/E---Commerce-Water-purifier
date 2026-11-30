import admin from 'firebase-admin';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { env } from './env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let firebaseApp = null;
let isMockFirebase = false;

function initializeFirebase() {
  if (admin.apps.length > 0) {
    return admin.app();
  }

  // 1. Check if raw JSON string is provided in env
  if (env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    try {
      const credentials = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT_JSON);
      firebaseApp = admin.initializeApp({
        credential: admin.credential.cert(credentials)
      });
      console.log('[Firebase Admin] Initialized successfully from FIREBASE_SERVICE_ACCOUNT_JSON.');
      return firebaseApp;
    } catch (err) {
      console.warn('[Firebase Admin] Failed parsing FIREBASE_SERVICE_ACCOUNT_JSON:', err.message);
    }
  }

  // 2. Check candidate paths for the service account file
  const candidatePaths = [
    env.FIREBASE_SERVICE_ACCOUNT_PATH && path.isAbsolute(env.FIREBASE_SERVICE_ACCOUNT_PATH)
      ? env.FIREBASE_SERVICE_ACCOUNT_PATH
      : null,
    env.FIREBASE_SERVICE_ACCOUNT_PATH
      ? path.resolve(__dirname, '../../', env.FIREBASE_SERVICE_ACCOUNT_PATH)
      : null,
    path.resolve(__dirname, '../../secrets/firebase-admin.json'),
    path.resolve(__dirname, '../../../secrets/firebase-admin.json'),
    env.FIREBASE_SERVICE_ACCOUNT_PATH
      ? path.resolve(process.cwd(), env.FIREBASE_SERVICE_ACCOUNT_PATH)
      : null,
    path.resolve(process.cwd(), 'secrets/firebase-admin.json'),
    path.resolve(process.cwd(), 'backend/secrets/firebase-admin.json'),
    process.env.GOOGLE_APPLICATION_CREDENTIALS || null
  ].filter(Boolean);

  const resolvedPath = candidatePaths.find(candidate => fs.existsSync(candidate));

  if (resolvedPath) {
    try {
      const serviceAccount = JSON.parse(fs.readFileSync(resolvedPath, 'utf8'));
      firebaseApp = admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
      });
      console.log(`[Firebase Admin] Initialized successfully from file: ${resolvedPath}`);
      return firebaseApp;
    } catch (err) {
      console.warn(`[Firebase Admin] Error reading credentials from ${resolvedPath}:`, err.message);
    }
  }

  // 3. Fallback: Local Development Sandbox Mock
  console.warn('[Firebase Admin WARNING] No valid Firebase service account found.');
  console.warn('[Firebase Admin WARNING] Running in DEV FALLBACK mode. Real Firebase token verification will require valid credentials in backend/secrets/firebase-admin.json.');
  isMockFirebase = true;

  return null;
}

initializeFirebase();

export { admin, isMockFirebase };
