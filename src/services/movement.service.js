const prisma = require("../config/database");
const AppError = require("../utils/appError");

class MovementService {
  /**
   * Registers stock entry or exit using Prisma transaction for atomicity and data consistency
   */
  async createMovement({ type, quantity, reason, productId, userId }) {
    const qty = Number(quantity);
    const prodId = Number(productId);
    const usrId = Number(userId);

    // Atomically execute stock check, update and movement record creation
    return await prisma.$transaction(async (tx) => {
      // 1. Fetch current product record
      const product = await tx.product.findUnique({
        where: { id: prodId },
      });

      if (!product) {
        throw new AppError("Produto informado não foi encontrado.", 404);
      }

      let newQuantity = product.quantity;

      if (type === "ENTRY") {
        newQuantity += qty;
      } else if (type === "EXIT") {
        // Business Rule: Impede saídas superiores ao estoque disponível
        if (product.quantity < qty) {
          throw new AppError(
            `Estoque insuficiente para realizar esta saída. Estoque disponível: ${product.quantity}, Quantidade solicitada: ${qty}.`,
            400
          );
        }
        newQuantity -= qty;
      } else {
        throw new AppError(
          "Tipo de movimentação inválido. Utilize 'ENTRY' para entrada ou 'EXIT' para saída.",
          400
        );
      }

      // 2. Update product quantity
      const updatedProduct = await tx.product.update({
        where: { id: prodId },
        data: { quantity: newQuantity },
      });

      // 3. Register movement history entry
      const movement = await tx.movement.create({
        data: {
          type,
          quantity: qty,
          reason: reason ? reason.trim() : null,
          productId: prodId,
          userId: usrId,
        },
        include: {
          product: {
            select: { id: true, name: true, sku: true },
          },
          user: {
            select: { id: true, name: true, email: true, role: true },
          },
        },
      });

      return {
        movement,
        product: {
          id: updatedProduct.id,
          name: updatedProduct.name,
          sku: updatedProduct.sku,
          previousQuantity: product.quantity,
          currentQuantity: updatedProduct.quantity,
          minStock: updatedProduct.minStock,
          isLowStock: updatedProduct.quantity <= updatedProduct.minStock,
        },
      };
    });
  }

  /**
   * Lists historical movements with comprehensive filtering and pagination
   */
  async listMovements({
    page = 1,
    limit = 10,
    productId,
    userId,
    type,
    startDate,
    endDate,
  }) {
    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.max(1, parseInt(limit, 10));
    const skip = (pageNum - 1) * limitNum;

    const where = {};

    if (productId) {
      where.productId = Number(productId);
    }

    if (userId) {
      where.userId = Number(userId);
    }

    if (type && ["ENTRY", "EXIT"].includes(type.toUpperCase())) {
      where.type = type.toUpperCase();
    }

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) {
        where.createdAt.gte = new Date(startDate);
      }
      if (endDate) {
        // Set end date to end of day if only date is passed
        const end = new Date(endDate);
        if (!endDate.includes("T")) {
          end.setHours(23, 59, 59, 999);
        }
        where.createdAt.lte = end;
      }
    }

    const [total, movements] = await Promise.all([
      prisma.movement.count({ where }),
      prisma.movement.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { createdAt: "desc" },
        include: {
          product: {
            select: {
              id: true,
              name: true,
              sku: true,
              price: true,
              quantity: true,
            },
          },
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true,
            },
          },
        },
      }),
    ]);

    const formattedMovements = movements.map((m) => ({
      ...m,
      product: {
        ...m.product,
        price: Number(m.product.price),
      },
    }));

    return {
      total,
      movements: formattedMovements,
      page: pageNum,
      limit: limitNum,
    };
  }

  /**
   * Retrieves single movement by ID
   */
  async getMovementById(id) {
    const movement = await prisma.movement.findUnique({
      where: { id: Number(id) },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            sku: true,
            price: true,
            quantity: true,
            category: { select: { id: true, name: true } },
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
    });

    if (!movement) {
      throw new AppError("Registro de movimentação não encontrado.", 404);
    }

    return {
      ...movement,
      product: {
        ...movement.product,
        price: Number(movement.product.price),
      },
    };
  }
}

module.exports = new MovementService();
