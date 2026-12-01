const validateCreateCategory = (data) => {
  const errors = [];

  if (!data.name || typeof data.name !== "string" || data.name.trim().length < 2) {
    errors.push("O nome da categoria é obrigatório e deve ter ao menos 2 caracteres.");
  }

  if (data.description !== undefined && data.description !== null && typeof data.description !== "string") {
    errors.push("A descrição deve ser um texto válido.");
  }

  return errors;
};

const validateUpdateCategory = (data) => {
  const errors = [];

  if (data.name !== undefined) {
    if (typeof data.name !== "string" || data.name.trim().length < 2) {
      errors.push("O nome da categoria deve ter ao menos 2 caracteres.");
    }
  }

  if (data.description !== undefined && data.description !== null && typeof data.description !== "string") {
    errors.push("A descrição deve ser um texto válido.");
  }

  return errors;
};

module.exports = {
  validateCreateCategory,
  validateUpdateCategory,
};
