const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validateRegister = (data) => {
  const errors = [];

  if (!data.name || typeof data.name !== "string" || data.name.trim().length < 2) {
    errors.push("O nome deve conter ao menos 2 caracteres.");
  }

  if (!data.email || typeof data.email !== "string" || !EMAIL_REGEX.test(data.email.trim())) {
    errors.push("Forneça um endereço de e-mail válido.");
  }

  if (!data.password || typeof data.password !== "string" || data.password.length < 6) {
    errors.push("A senha deve conter no mínimo 6 caracteres.");
  }

  if (data.role && !["ADMIN", "EMPLOYEE"].includes(data.role)) {
    errors.push("O perfil de usuário deve ser ADMIN ou EMPLOYEE.");
  }

  return errors;
};

const validateLogin = (data) => {
  const errors = [];

  if (!data.email || typeof data.email !== "string" || !EMAIL_REGEX.test(data.email.trim())) {
    errors.push("Forneça um e-mail válido para autenticação.");
  }

  if (!data.password || typeof data.password !== "string" || data.password.trim() === "") {
    errors.push("A senha é obrigatória.");
  }

  return errors;
};

module.exports = {
  validateRegister,
  validateLogin,
};
