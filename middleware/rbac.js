/**
 * Role-Based Access Control (RBAC) middleware.
 * Restricts access to routes based on user role.
 *
 * Usage:
 *   router.get('/admin-only', authenticate, authorize('super_admin'), controller);
 *   router.get('/staff', authenticate, authorize('super_admin', 'librarian'), controller);
 */

const ROLES = {
  SUPER_ADMIN: 'super_admin',
  LIBRARIAN: 'librarian',
  MEMBER: 'member',
};

function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.'
      });
    }

    const userRole = req.user.role;

    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Insufficient permissions.',
        requiredRoles: allowedRoles,
        userRole: userRole
      });
    }

    next();
  };
}

module.exports = { authorize, ROLES };
