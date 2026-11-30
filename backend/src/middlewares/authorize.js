/**
 * Authorization Middleware
 * Enforces role-based permissions based on the user record in MySQL.
 */

/**
 * Restricts access to specified roles (e.g. 'ADMIN', 'DEALER', 'CUSTOMER').
 * @param  {...string} allowedRoles
 */
export function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized. User context missing.'
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden. Role "${req.user.role}" does not have permission to access this resource. Required: [${allowedRoles.join(', ')}].`
      });
    }

    next();
  };
}

/**
 * Requires the authenticated user to be an APPROVED Dealer.
 * Blocks PENDING, REJECTED, or SUSPENDED dealers from wholesale pricing and bulk checkout.
 */
export function requireApprovedDealer(req, res, next) {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized. User context missing.'
    });
  }

  if (req.user.role !== 'DEALER') {
    return res.status(403).json({
      success: false,
      message: 'Forbidden. This endpoint is strictly reserved for Dealers.'
    });
  }

  const dealerProfile = req.user.dealer_profile;
  if (!dealerProfile) {
    return res.status(403).json({
      success: false,
      message: 'Dealer business profile not found. Please complete dealer registration.'
    });
  }

  if (dealerProfile.approval_status !== 'APPROVED') {
    return res.status(403).json({
      success: false,
      message: `Dealer access restricted. Current application status: ${dealerProfile.approval_status}. Wholesale pricing and bulk ordering require ADMIN approval.`,
      approval_status: dealerProfile.approval_status,
      rejection_reason: dealerProfile.rejection_reason || null
    });
  }

  next();
}

/**
 * Ensures user is either an ADMIN or operating on their own resource.
 * @param {string} paramKey - Key in req.params containing target user ID (default: 'userId')
 */
export function requireSelfOrAdmin(paramKey = 'userId') {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const targetId = req.params[paramKey] || req.body[paramKey];
    if (req.user.role === 'ADMIN' || (targetId && String(req.user.id) === String(targetId))) {
      return next();
    }

    return res.status(403).json({
      success: false,
      message: 'Forbidden. You cannot access or modify another user\'s resources.'
    });
  };
}
