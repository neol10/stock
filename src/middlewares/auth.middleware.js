const jwt = require("jsonwebtoken");
const prisma = require("../config/database");
const env = require("../config/env");
const AppError = require("../utils/appError");
const catchAsync = require("../utils/catchAsync");

const authenticate = catchAsync(async (req, res, next) => {
  let token = null;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer ")
  ) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    return next(
      new AppError(
        "Acesso negado. Token de autenticação não fornecido.",
        401
      )
    );
  }

  // Verify JWT token
  const decoded = jwt.verify(token, env.JWT_SECRET);

  // Check if user still exists
  const currentUser = await prisma.user.findUnique({
    where: { id: decoded.id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!currentUser) {
    return next(
      new AppError(
        "O usuário associado a este token não existe mais no sistema.",
        401
      )
    );
  }

  req.user = currentUser;
  next();
});

module.exports = authenticate;
