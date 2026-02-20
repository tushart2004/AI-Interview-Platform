const { ROLES } = require('../config/constants');

/**
 * Role-based access control middleware
 */
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required', status: 'error' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Access denied. Required roles: ${allowedRoles.join(', ')}`,
        status: 'error',
      });
    }

    next();
  };
};

/**
 * Admin only middleware
 */
const adminOnly = authorize(ROLES.ADMIN);

/**
 * Recruiter or admin middleware
 */
const recruiterAccess = authorize(ROLES.ADMIN, ROLES.RECRUITER, ROLES.MENTOR);

module.exports = { authorize, adminOnly, recruiterAccess };
