import { ensureDatabaseExists, verifyConnection, sequelize } from '../config/database.js';
import { initializeSchema, User, Cart } from '../models/index.js';
import { admin, isMockFirebase } from '../config/firebase.js';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@waterpurifier.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Admin@123456';
const ADMIN_NAME = 'Master Administrator';
const ADMIN_PHONE = '+919876543210';

async function seedAdmin() {
  console.log('====================================================');
  console.log('Starting Initial Admin Setup...');
  console.log('====================================================');

  try {
    await ensureDatabaseExists();
    await verifyConnection();
    await initializeSchema();

    let firebaseUid = 'admin-master-uid';

    // 1. Create or retrieve admin in Firebase Auth (if Firebase Admin is active)
    if (!isMockFirebase && admin && admin.apps.length > 0) {
      try {
        console.log(`Checking Firebase Auth for ${ADMIN_EMAIL}...`);
        const existingFbUser = await admin.auth().getUserByEmail(ADMIN_EMAIL);
        firebaseUid = existingFbUser.uid;
        console.log(`Found existing Firebase user (UID: ${firebaseUid}).`);
      } catch (err) {
        if (err.code === 'auth/user-not-found') {
          console.log(`Creating Firebase Auth user for ${ADMIN_EMAIL}...`);
          const newFbUser = await admin.auth().createUser({
            email: ADMIN_EMAIL,
            emailVerified: true,
            password: ADMIN_PASSWORD,
            displayName: ADMIN_NAME,
            disabled: false
          });
          firebaseUid = newFbUser.uid;
          console.log(`Created Firebase user (UID: ${firebaseUid}).`);
        } else {
          console.warn(`Firebase Auth lookup warning: ${err.message}. Using default UID.`);
        }
      }
    } else {
      console.log(`[DEV MODE] Running without live Firebase Admin. Using mock UID: "${firebaseUid}".`);
    }

    // 2. Check if Admin exists in MySQL
    let adminUser = await User.findOne({
      where: { email: ADMIN_EMAIL }
    });

    if (adminUser) {
      console.log(`Admin user "${ADMIN_EMAIL}" already exists in MySQL (ID: ${adminUser.id}, Role: ${adminUser.role}).`);
      if (adminUser.role !== 'ADMIN' || adminUser.status !== 'ACTIVE' || adminUser.firebase_uid !== firebaseUid) {
        adminUser.role = 'ADMIN';
        adminUser.status = 'ACTIVE';
        adminUser.firebase_uid = firebaseUid;
        await adminUser.save();
        console.log(`Updated admin user privileges in MySQL.`);
      }
    } else {
      console.log(`Creating Admin record in MySQL...`);
      adminUser = await User.create({
        firebase_uid: firebaseUid,
        name: ADMIN_NAME,
        email: ADMIN_EMAIL,
        phone: ADMIN_PHONE,
        role: 'ADMIN',
        status: 'ACTIVE'
      });

      // Create an active cart for the admin as well
      await Cart.create({ user_id: adminUser.id });
      console.log(`Admin record successfully created in MySQL (ID: ${adminUser.id}).`);
    }

    console.log('====================================================');
    console.log('Admin Account Credentials:');
    console.log(`Email:    ${ADMIN_EMAIL}`);
    console.log(`Password: ${ADMIN_PASSWORD}`);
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

seedAdmin();
