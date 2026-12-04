import { AuthService } from './auth.service.js';

export class AuthController {
  /**
   * POST /api/auth/sync
   * Synchronizes Firebase user session with MySQL.
   */
  static async sync(req, res, next) {
    try {
      const firebaseUser = req.firebaseUser;
      if (!firebaseUser) {
        return res.status(401).json({
          success: false,
          message: 'Missing Firebase identity in request.'
        });
      }

      const user = await AuthService.syncUser(firebaseUser, req.body);

      return res.status(200).json({
        success: true,
        message: 'User synchronized successfully',
        data: {
          id: user.id,
          firebase_uid: user.firebase_uid,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          status: user.status,
          profile_image_url: user.profile_image_url,
          dealer_profile: user.dealer_profile || null
        }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/users/me
   * Fetches current authenticated user's profile and permissions.
   */
  static async getMe(req, res, next) {
    try {
      const user = await AuthService.getProfile(req.user.id);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Profile fetched successfully',
        data: {
          id: user.id,
          firebase_uid: user.firebase_uid,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          status: user.status,
          profile_image_url: user.profile_image_url,
          dealer_profile: user.dealer_profile || null
        }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/users/me/dealer-address
   * Allows a dealer to update their business address.
   */
  static async updateDealerAddress(req, res, next) {
    try {
      const updated = await AuthService.updateDealerAddress(req.user.id, req.body);
      return res.status(200).json({
        success: true,
        message: 'Dealer business address updated successfully',
        data: updated
      });
    } catch (error) {
      next(error);
    }
  }
}
