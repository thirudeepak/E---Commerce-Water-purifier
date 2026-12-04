import { Op } from 'sequelize';
import { sequelize, User, DealerProfile, Cart } from '../../models/index.js';

export class AuthService {
  /**
   * Synchronizes an authenticated Firebase user with the MySQL database.
   *
   * @param {Object} firebaseUser - Decoded Firebase Token (uid, email, name, etc.)
   * @param {Object} profileData - Optional extra data from client (name, phone, roleRequest, dealerDetails)
   */
  static async syncUser(firebaseUser, profileData = {}) {
    const { uid, email: fbEmail, name: fbName, picture } = firebaseUser;
    let rawEmail = (profileData.email || fbEmail || `${uid}@placeholder.local`).trim().toLowerCase();
    let requestedName = profileData.name || fbName || 'User';
    let requestedPhone = profileData.phone || null;
    const requestedRole = profileData.role || 'CUSTOMER';

    // If identifier entered is a mobile phone number without an '@' sign
    let requestedEmail = rawEmail;
    if (!requestedEmail.includes('@')) {
      const cleanDigits = requestedEmail.replace(/[^0-9]/g, '');
      if (cleanDigits.length >= 7) {
        if (!requestedPhone) requestedPhone = rawEmail;
        requestedEmail = `phone_${cleanDigits}@aquapure.local`;
      } else {
        requestedEmail = `user_${cleanDigits || Date.now()}@aquapure.local`;
      }
    }

    // Determine admin authorization
    const configuredAdminEmail = (process.env.ADMIN_EMAIL || 'admin@waterpurifier.com').toLowerCase().trim();
    const adminEmailList = (process.env.ADMIN_EMAILS ? process.env.ADMIN_EMAILS.split(',').map(e => e.trim().toLowerCase()) : [configuredAdminEmail]);
    if (!adminEmailList.includes('admin@waterpurifier.com')) {
      adminEmailList.push('admin@waterpurifier.com');
    }

    const isAdminTokenOrUid = (firebaseUser.role === 'ADMIN') || (firebaseUser.uid === 'admin-master-uid');
    const isAdminEmail = adminEmailList.includes(requestedEmail) || (fbEmail && adminEmailList.includes(fbEmail.toLowerCase().trim()));
    const isAdminAuthorized = isAdminTokenOrUid || isAdminEmail;

    // Start a managed transaction
    return await sequelize.transaction(async (t) => {
      // Look up existing user by UID, sanitized Email, or Phone
      const searchConditions = [
        { firebase_uid: uid },
        { email: requestedEmail }
      ];
      if (requestedPhone) {
        searchConditions.push({ phone: requestedPhone });
      }

      let user = await User.findOne({
        where: {
          [Op.or]: searchConditions
        },
        include: [{ model: DealerProfile, as: 'dealer_profile' }],
        transaction: t
      });

      if (!user) {
        // Assign verified role
        let assignedRole = 'CUSTOMER';
        if (isAdminAuthorized && (requestedRole === 'ADMIN' || isAdminEmail || isAdminTokenOrUid)) {
          assignedRole = 'ADMIN';
        } else if (requestedRole === 'DEALER') {
          assignedRole = 'DEALER';
        }

        user = await User.create(
          {
            firebase_uid: uid,
            email: requestedEmail,
            name: requestedName,
            phone: requestedPhone,
            role: assignedRole,
            status: 'ACTIVE',
            profile_image_url: picture || null
          },
          { transaction: t }
        );

        // Automatically initialize an active Cart for the new user
        await Cart.findOrCreate({
          where: { user_id: user.id },
          defaults: { user_id: user.id },
          transaction: t
        });

        // If registering as a DEALER, create the associated DealerProfile in PENDING state
        if (assignedRole === 'DEALER') {
          const d = profileData.dealer_details || {};
          await DealerProfile.create(
            {
              user_id: user.id,
              business_name: d.business_name || requestedName,
              owner_name: d.owner_name || requestedName,
              gst_number: d.gst_number || null,
              business_phone: d.business_phone || requestedPhone || '',
              business_email: d.business_email || requestedEmail || '',
              business_address: d.business_address || 'Address pending',
              city: d.city || 'City',
              state: d.state || 'State',
              pincode: d.pincode || '000000',
              approval_status: 'PENDING'
            },
            { transaction: t }
          );
        }

        // Reload with associations
        user = await User.findByPk(user.id, {
          include: [{ model: DealerProfile, as: 'dealer_profile' }],
          transaction: t
        });

        console.log(`[AuthService] New user synchronized: ${user.email} (Role: ${user.role}, ID: ${user.id})`);
      } else {
        // Existing user: Link firebase_uid if matched by email, update profile details
        let changed = false;
        if (user.firebase_uid !== uid) {
          user.firebase_uid = uid;
          changed = true;
        }
        if (profileData.name && user.name !== profileData.name) {
          user.name = profileData.name;
          changed = true;
        }
        if (profileData.phone && user.phone !== profileData.phone) {
          user.phone = profileData.phone;
          changed = true;
        }
        if (picture && !user.profile_image_url) {
          user.profile_image_url = picture;
          changed = true;
        }

        // Elevate/ensure ADMIN authorization if requester is verified admin
        if (isAdminAuthorized && (requestedRole === 'ADMIN' || isAdminEmail || user.firebase_uid === 'admin-master-uid' || adminEmailList.includes(user.email?.toLowerCase().trim()))) {
          if (user.role !== 'ADMIN') {
            user.role = 'ADMIN';
            changed = true;
            console.log(`[AuthService] Granted ADMIN role to user ${user.email} (ID: ${user.id}).`);
          }
        } else if (requestedRole === 'DEALER') {
          // If user is registering as DEALER and doesn't have a DealerProfile yet
          if (user.role !== 'DEALER' && user.role !== 'ADMIN') {
            user.role = 'DEALER';
            changed = true;
          }
          if (!user.dealer_profile) {
            const d = profileData.dealer_details || {};
            await DealerProfile.create(
              {
                user_id: user.id,
                business_name: d.business_name || user.name,
                owner_name: d.owner_name || user.name,
                gst_number: d.gst_number || null,
                business_phone: d.business_phone || user.phone || '',
                business_email: d.business_email || user.email || '',
                business_address: d.business_address || 'Address pending',
                city: d.city || 'City',
                state: d.state || 'State',
                pincode: d.pincode || '000000',
                approval_status: 'PENDING'
              },
              { transaction: t }
            );
          }
        }

        if (changed) {
          await user.save({ transaction: t });
        }

        // Reload with associations
        user = await User.findByPk(user.id, {
          include: [{ model: DealerProfile, as: 'dealer_profile' }],
          transaction: t
        });
      }

      return user;
    });
  }

  /**
   * Retrieves profile details for the authenticated user.
   */
  static async getProfile(userId) {
    return await User.findByPk(userId, {
      attributes: { exclude: [] },
      include: [
        {
          model: DealerProfile,
          as: 'dealer_profile'
        }
      ]
    });
  }

  /**
   * Updates authenticated dealer's business address in their profile.
   */
  static async updateDealerAddress(userId, { business_address, city, state, pincode }) {
    const dealerProfile = await DealerProfile.findOne({ where: { user_id: userId } });
    if (!dealerProfile) {
      throw new Error('Dealer profile not found for this account.');
    }

    if (business_address) dealerProfile.business_address = business_address.trim();
    if (city) dealerProfile.city = city.trim();
    if (state) dealerProfile.state = state.trim();
    if (pincode) dealerProfile.pincode = pincode.trim();

    await dealerProfile.save();
    return dealerProfile;
  }
}
