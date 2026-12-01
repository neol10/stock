const AppError = require("../utils/appError");

/**
 * Restricts access to specific user roles
 * @param  {...string} roles - e.g. 'ADMIN', 'EMPLOYEE'
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(
        new AppError(
          "Acesso não autorizado. Seu perfil não possui permissão para executar esta ação.",
          403
        )
      );
    }
    next();
  };
};

module.exports = authorize;
