import { admin, isMockFirebase } from '../config/firebase.js';
import { User, DealerProfile } from '../models/index.js';

/**
 * Authentication Middleware
 * Verifies Firebase ID Token, resolves the associated MySQL user,
 * and attaches user object & verified role to req.user.
 */
export async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Missing or malformed Bearer token.'
      });
    }

    const token = authHeader.split('Bearer ')[1].trim();

    let decodedToken = null;

    // 1. Check for development mock tokens (allows rapid local testing & instant user creation)
    if (token.startsWith('dev_mock_')) {
      const parts = token.split('_');
      const role = (parts[2] || 'CUSTOMER').toUpperCase();
      let uid = `mock-uid-${parts[2] || 'customer'}`;
      let email = `${role.toLowerCase()}@waterpurifier.local`;
      let name = `Dev ${role}`;

      if (token === 'dev_mock_admin') {
        uid = 'admin-master-uid';
        email = 'admin@waterpurifier.com';
        name = 'Master Administrator';
      } else if (parts[3]) {
        try {
          const raw = Buffer.from(parts.slice(3).join('_'), 'base64').toString('utf8');
          const data = JSON.parse(raw);
          if (data.uid) uid = data.uid;
          if (data.email) {
            let parsedEmail = data.email.toLowerCase().trim();
            if (!parsedEmail.includes('@')) {
              const digits = parsedEmail.replace(/[^0-9]/g, '');
              parsedEmail = `phone_${digits || Date.now()}@aquapure.local`;
            }
            email = parsedEmail;
          }
          if (data.name) name = data.name;
        } catch (e) {
          // Fallback to basic mock
        }
      }

      decodedToken = {
        uid,
        email,
        name,
        role
      };
    } else if (!isMockFirebase && admin && admin.apps.length > 0) {
      // Real live Firebase Admin verification
      try {
        decodedToken = await admin.auth().verifyIdToken(token);
      } catch (fbError) {
        return res.status(401).json({
          success: false,
          message: 'Invalid or expired authentication token.',
          error: fbError.message
        });
      }
    } else {
      return res.status(401).json({
        success: false,
        message: 'Firebase Admin not configured on server. Provide a valid dev mock token (e.g. Bearer dev_mock_admin) or configure backend/secrets/firebase-admin.json.'
      });
    }

    if (!decodedToken || !decodedToken.uid) {
      return res.status(401).json({
        success: false,
        message: 'Authentication failed. Could not verify identity.'
      });
    }

    // 2. Fetch the corresponding User record from MySQL (Single Source of Truth)
    const user = await User.findOne({
      where: { firebase_uid: decodedToken.uid },
      include: [
        {
          model: DealerProfile,
          as: 'dealer_profile'
        }
      ]
    });

    if (!user) {
      // User exists in Firebase but has not synced with MySQL
      // Attach decoded token so /api/auth/sync can create the record
      req.firebaseUser = decodedToken;
      if (req.path === '/sync' || req.path === '/api/auth/sync' || req.originalUrl?.includes('/auth/sync')) {
        return next();
      }
      return res.status(404).json({
        success: false,
        message: 'User profile not found in database. Please synchronize profile via /api/auth/sync.',
        code: 'USER_NOT_SYNCED'
      });
    }

    // 3. Check account status
    if (user.status === 'SUSPENDED') {
      return res.status(403).json({
        success: false,
        message: 'Account is suspended. Please contact support.'
      });
    }

    if (user.status === 'INACTIVE') {
      return res.status(403).json({
        success: false,
        message: 'Account is inactive.'
      });
    }

    // Attach verified user and decoded token to request
    req.user = user;
    req.firebaseUser = decodedToken;

    return next();
  } catch (error) {
    console.error('[Auth Middleware Error]:', error);
    return res.status(500).json({
      success: false,
      message: 'Authentication processing error',
      error: error.message
    });
  }
}

/**
 * Optional Authentication Middleware
 * If Authorization header is provided, populates req.user.
 * If not provided or invalid, continues without error as a guest.
 */
export async function optionalAuthenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    req.user = null;
    return next();
  }

  try {
    return await authenticate(req, res, next);
  } catch {
    req.user = null;
    return next();
  }
}

