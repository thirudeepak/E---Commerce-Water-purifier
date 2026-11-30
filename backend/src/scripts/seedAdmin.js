import { ensureDatabaseExists, verifyConnection, sequelize } from '../config/database.js';
import { initializeSchema, User, Cart } from '../models/index.js';
import { admin, isMockFirebase } from '../config/firebase.js';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@waterpurifier.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Admin@123456';
const ADMIN_NAME = 'Master Administrator';
const ADMIN_PHONE = '+919876543210';

export async function ensureAdminSeed() {
  const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@waterpurifier.com';
  const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Admin@123456';
  const ADMIN_NAME = 'Master Administrator';
  const ADMIN_PHONE = '+919876543210';

  let firebaseUid = 'admin-master-uid';

  // 1. Create or retrieve admin in Firebase Auth (if Firebase Admin is active)
  if (!isMockFirebase && admin && admin.apps.length > 0) {
    try {
      const existingFbUser = await admin.auth().getUserByEmail(ADMIN_EMAIL);
      firebaseUid = existingFbUser.uid;
    } catch (err) {
      if (err.code === 'auth/user-not-found') {
        try {
          const newFbUser = await admin.auth().createUser({
            email: ADMIN_EMAIL,
            emailVerified: true,
            password: ADMIN_PASSWORD,
            displayName: ADMIN_NAME,
            disabled: false
          });
          firebaseUid = newFbUser.uid;
        } catch (createErr) {
          console.warn(`[Admin Seed Warning]: Failed creating Firebase user: ${createErr.message}`);
        }
      } else {
        console.warn(`[Admin Seed Warning]: Firebase lookup: ${err.message}`);
      }
    }
  }

  // 2. Check if Admin exists in MySQL
  let adminUser = await User.findOne({
    where: { email: ADMIN_EMAIL }
  });

  if (adminUser) {
    if (adminUser.role !== 'ADMIN' || adminUser.status !== 'ACTIVE' || adminUser.firebase_uid !== firebaseUid) {
      adminUser.role = 'ADMIN';
      adminUser.status = 'ACTIVE';
      adminUser.firebase_uid = firebaseUid;
      await adminUser.save();
      console.log(`[Admin Seed] Admin user "${ADMIN_EMAIL}" updated to ADMIN role in MySQL.`);
    } else {
      console.log(`[Admin Seed] Admin user "${ADMIN_EMAIL}" is active in MySQL.`);
    }
  } else {
    adminUser = await User.create({
      firebase_uid: firebaseUid,
      name: ADMIN_NAME,
      email: ADMIN_EMAIL,
      phone: ADMIN_PHONE,
      role: 'ADMIN',
      status: 'ACTIVE'
    });

    await Cart.findOrCreate({
      where: { user_id: adminUser.id },
      defaults: { user_id: adminUser.id }
    });
    console.log(`[Admin Seed] Admin record successfully created in MySQL (ID: ${adminUser.id}).`);
  }

  return adminUser;
}

async function runSeedCLI() {
  console.log('====================================================');
  console.log('Starting Initial Admin Setup...');
  console.log('====================================================');

  try {
    await ensureDatabaseExists();
    await verifyConnection();
    await initializeSchema();

    const adminUser = await ensureAdminSeed();

    console.log('====================================================');
    console.log('Admin Account Credentials:');
    console.log(`Email:    ${adminUser.email}`);
    console.log(`Role:     ${adminUser.role}`);
    console.log(`Status:   ${adminUser.status}`);
    console.log(`UID:      ${adminUser.firebase_uid}`);
    console.log('====================================================');
    console.log('Admin Setup Completed Successfully!');

    await sequelize.close();
    process.exit(0);
  } catch (error) {
    console.error('ERROR during Admin setup:', error);
    process.exit(1);
  }
}

// Execute CLI run if script is directly executed
if (process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('src/scripts/seedAdmin.js')) {
  runSeedCLI();
}
