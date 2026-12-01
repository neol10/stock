const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validateCreateUser = (data) => {
  const errors = [];

  if (!data.name || typeof data.name !== "string" || data.name.trim().length < 2) {
    errors.push("O nome é obrigatório e deve ter ao menos 2 caracteres.");
  }

  if (!data.email || typeof data.email !== "string" || !EMAIL_REGEX.test(data.email.trim())) {
    errors.push("O e-mail informado é inválido.");
  }

  if (!data.password || typeof data.password !== "string" || data.password.length < 6) {
    errors.push("A senha deve ter no mínimo 6 caracteres.");
  }

  if (!data.role || !["ADMIN", "EMPLOYEE"].includes(data.role)) {
    errors.push("O perfil de acesso deve ser ADMIN ou EMPLOYEE.");
  }

  return errors;
};

const validateUpdateUser = (data) => {
  const errors = [];

  if (data.name !== undefined) {
    if (typeof data.name !== "string" || data.name.trim().length < 2) {
      errors.push("O nome deve ter ao menos 2 caracteres.");
    }
  }

  if (data.email !== undefined) {
    if (typeof data.email !== "string" || !EMAIL_REGEX.test(data.email.trim())) {
      errors.push("O e-mail informado é inválido.");
    }
  }

  if (data.password !== undefined) {
    if (typeof data.password !== "string" || data.password.length < 6) {
      errors.push("A nova senha deve ter no mínimo 6 caracteres.");
    }
  }

  if (data.role !== undefined) {
    if (!["ADMIN", "EMPLOYEE"].includes(data.role)) {
      errors.push("O perfil de acesso deve ser ADMIN ou EMPLOYEE.");
    }
  }

  return errors;
};

module.exports = {
  validateCreateUser,
  validateUpdateUser,
};
