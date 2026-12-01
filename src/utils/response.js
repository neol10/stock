/**
 * Standardized API response formatters
 */

const success = (res, data, message = "Operação realizada com sucesso", statusCode = 200) => {
  return res.status(statusCode).json({
    status: "success",
    message,
    data,
  });
};

const created = (res, data, message = "Recurso criado com sucesso") => {
  return success(res, data, message, 201);
};

const paginated = (res, items, total, page, limit, message = "Consulta realizada com sucesso") => {
  const totalPages = Math.ceil(total / limit) || 1;
  return res.status(200).json({
    status: "success",
    message,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
    data: items,
  });
};

module.exports = {
  success,
  created,
  paginated,
};
