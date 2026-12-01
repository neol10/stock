const validateCreateProduct = (data) => {
  const errors = [];

  if (!data.name || typeof data.name !== "string" || data.name.trim().length < 2) {
    errors.push("O nome do produto é obrigatório e deve ter ao menos 2 caracteres.");
  }

  if (!data.sku || typeof data.sku !== "string" || data.sku.trim().length < 2) {
    errors.push("O SKU (código do produto) é obrigatório e deve ter ao menos 2 caracteres.");
  }

  if (data.price === undefined || data.price === null || isNaN(Number(data.price)) || Number(data.price) < 0) {
    errors.push("O preço deve ser um valor numérico maior ou igual a 0.");
  }

  if (data.quantity !== undefined && (!Number.isInteger(Number(data.quantity)) || Number(data.quantity) < 0)) {
    errors.push("A quantidade inicial deve ser um número inteiro maior ou igual a 0.");
  }

  if (data.minStock !== undefined && (!Number.isInteger(Number(data.minStock)) || Number(data.minStock) < 0)) {
    errors.push("O estoque mínimo deve ser um número inteiro maior ou igual a 0.");
  }

  if (data.categoryId === undefined || data.categoryId === null || !Number.isInteger(Number(data.categoryId))) {
    errors.push("O ID da categoria (categoryId) é obrigatório e deve ser um número inteiro.");
  }

  return errors;
};

const validateUpdateProduct = (data) => {
  const errors = [];

  if (data.name !== undefined) {
    if (typeof data.name !== "string" || data.name.trim().length < 2) {
      errors.push("O nome do produto deve ter ao menos 2 caracteres.");
    }
  }

  if (data.sku !== undefined) {
    if (typeof data.sku !== "string" || data.sku.trim().length < 2) {
      errors.push("O SKU deve ter ao menos 2 caracteres.");
    }
  }

  if (data.price !== undefined) {
    if (isNaN(Number(data.price)) || Number(data.price) < 0) {
      errors.push("O preço deve ser um número maior ou igual a 0.");
    }
  }

  if (data.quantity !== undefined) {
    if (!Number.isInteger(Number(data.quantity)) || Number(data.quantity) < 0) {
      errors.push("A quantidade deve ser um número inteiro maior ou igual a 0.");
    }
  }

  if (data.minStock !== undefined) {
    if (!Number.isInteger(Number(data.minStock)) || Number(data.minStock) < 0) {
      errors.push("O estoque mínimo deve ser um número inteiro maior ou igual a 0.");
    }
  }

  if (data.categoryId !== undefined) {
    if (!Number.isInteger(Number(data.categoryId))) {
      errors.push("O ID da categoria (categoryId) deve ser um número inteiro.");
    }
  }

  return errors;
};

module.exports = {
  validateCreateProduct,
  validateUpdateProduct,
};
