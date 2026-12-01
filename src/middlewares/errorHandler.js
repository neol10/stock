const AppError = require("../utils/appError");

/**
 * Maps Prisma specific error codes to user-friendly AppError instances
 */
const handlePrismaError = (err) => {
  if (err.code === "P2002") {
    const fields = err.meta?.target ? err.meta.target.join(", ") : "campo único";
    return new AppError(`Já existe um registro com este valor duplicado: [${fields}].`, 409);
  }
  if (err.code === "P2025") {
    return new AppError("O registro solicitado não foi encontrado.", 404);
  }
  if (err.code === "P2003") {
    return new AppError(
      "Ação não permitida: restrição de integridade referencial violada.",
      400
    );
  }
  return new AppError("Erro na operação de banco de dados.", 500);
};

const handleJWTError = () =>
  new AppError("Token inválido. Por favor, realize o login novamente.", 401);

const handleJWTExpiredError = () =>
  new AppError("Seu token de autenticação expirou. Por favor, faça login novamente.", 401);

/**
 * Centralized global error handling middleware
 */
const errorHandler = (err, req, res, next) => {
  let error = err;

  // Normalization for known errors
  if (error.name === "PrismaClientKnownRequestError") {
    error = handlePrismaError(error);
  } else if (error.name === "JsonWebTokenError") {
    error = handleJWTError();
  } else if (error.name === "TokenExpiredError") {
    error = handleJWTExpiredError();
  } else if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    error = new AppError("JSON mal formatado na requisição.", 400);
  }

  const statusCode = error.statusCode || 500;
  const status = error.status || "error";
  const message = error.message || "Ocorreu um erro interno no servidor.";

  const responsePayload = {
    status,
    message,
  };

  if (error.details) {
    responsePayload.details = error.details;
  }

  if (process.env.NODE_ENV === "development" && !error.isOperational) {
    responsePayload.stack = err.stack;
  }

  res.status(statusCode).json(responsePayload);
};

module.exports = errorHandler;
