const movementService = require("../services/movement.service");
const catchAsync = require("../utils/catchAsync");
const response = require("../utils/response");

class MovementController {
  create = catchAsync(async (req, res) => {
    const { type, quantity, reason, productId } = req.body;
    const userId = req.user.id;

    const result = await movementService.createMovement({
      type,
      quantity,
      reason,
      productId,
      userId,
    });

    const actionText = type === "ENTRY" ? "Entrada" : "Saída";
    return response.created(
      res,
      result,
      `${actionText} de estoque registrada com sucesso.`
    );
  });

  list = catchAsync(async (req, res) => {
    const { page, limit, productId, userId, type, startDate, endDate } = req.query;

    const { total, movements, page: currentPage, limit: currentLimit } =
      await movementService.listMovements({
        page,
        limit,
        productId,
        userId,
        type,
        startDate,
        endDate,
      });

    return response.paginated(
      res,
      movements,
      total,
      currentPage,
      currentLimit,
      "Histórico de movimentações recuperado com sucesso."
    );
  });

  getById = catchAsync(async (req, res) => {
    const movement = await movementService.getMovementById(req.params.id);
    return response.success(res, movement, "Movimentação recuperada com sucesso.");
  });
}

module.exports = new MovementController();
