const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: No user information'
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: ${req.user.role} role not allowed`
      });
    }

    next();
  };
};

const isAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  
  return res.status(403).json({
    success: false,
    message: 'Forbidden: Admin access required'
  });
};

const isEmployee = (req, res, next) => {
  if (req.user && req.user.role === 'employee') {
    return next();
  }
  
  return res.status(403).json({
    success: false,
    message: 'Forbidden: Employee access required'
  });
};

const canManageEmployees = (req, res, next) => {
  const allowedRoles = ['admin', 'manager'];
  
  if (req.user && allowedRoles.includes(req.user.role)) {
    return next();
  }
  
  return res.status(403).json({
    success: false,
    message: 'Forbidden: Insufficient permissions to manage employees'
  });
};

module.exports = {
  authorize,
  isAdmin,
  isEmployee,
  canManageEmployees
};