const validateCreateMovement = (data) => {
  const errors = [];

  if (!data.type || !["ENTRY", "EXIT"].includes(data.type)) {
    errors.push("O tipo de movimentação é obrigatório e deve ser 'ENTRY' (entrada) ou 'EXIT' (saída).");
  }

  if (
    data.quantity === undefined ||
    data.quantity === null ||
    !Number.isInteger(Number(data.quantity)) ||
    Number(data.quantity) <= 0
  ) {
    errors.push("A quantidade movimentada deve ser um número inteiro estritamente positivo (maior que zero).");
  }

  if (
    data.productId === undefined ||
    data.productId === null ||
    !Number.isInteger(Number(data.productId)) ||
    Number(data.productId) <= 0
  ) {
    errors.push("O ID do produto (productId) é obrigatório e deve ser um número inteiro válido.");
  }

  if (data.reason !== undefined && data.reason !== null && typeof data.reason !== "string") {
    errors.push("O motivo (reason) deve ser um texto válido.");
  }

  return errors;
};

module.exports = {
  validateCreateMovement,
};
