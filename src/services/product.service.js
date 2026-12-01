const prisma = require("../config/database");
const AppError = require("../utils/appError");

class ProductService {
  /**
   * List products with search, filtering, sorting and pagination
   */
  async listProducts({
    page = 1,
    limit = 10,
    search = "",
    categoryId,
    minPrice,
    maxPrice,
    lowStock,
    inStock,
    outOfStock,
    sortBy = "createdAt",
    sortOrder = "desc",
  }) {
    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.max(1, parseInt(limit, 10));
    const skip = (pageNum - 1) * limitNum;

    const where = {};

    // Search by name, sku or description
    if (search && search.trim() !== "") {
      const term = search.trim();
      where.OR = [
        { name: { contains: term, mode: "insensitive" } },
        { sku: { contains: term, mode: "insensitive" } },
        { description: { contains: term, mode: "insensitive" } },
      ];
    }

    // Filter by Category
    if (categoryId) {
      where.categoryId = Number(categoryId);
    }

    // Filter by Price range
    if (minPrice !== undefined || maxPrice !== undefined) {
      where.price = {};
      if (minPrice !== undefined && !isNaN(Number(minPrice))) {
        where.price.gte = Number(minPrice);
      }
      if (maxPrice !== undefined && !isNaN(Number(maxPrice))) {
        where.price.lte = Number(maxPrice);
      }
    }

    // Filter by Stock status
    if (outOfStock === "true" || outOfStock === true) {
      where.quantity = 0;
    } else if (inStock === "true" || inStock === true) {
      where.quantity = { gt: 0 };
    }

    // Sort options
    const allowedSortFields = ["name", "sku", "price", "quantity", "minStock", "createdAt"];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : "createdAt";
    const orderDirection = sortOrder.toLowerCase() === "asc" ? "asc" : "desc";

    const [total, products] = await Promise.all([
      prisma.product.count({ where }),
      prisma.product.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { [sortField]: orderDirection },
        include: {
          category: {
            select: {
              id: true,
              name: true,
            },
          },
          _count: {
            select: { movements: true },
          },
        },
      }),
    ]);

    // Format products and add isLowStock indicator
    let formattedProducts = products.map((prod) => ({
      ...prod,
      price: Number(prod.price),
      isLowStock: prod.quantity <= prod.minStock,
    }));

    // If lowStock filter requested specifically
    if (lowStock === "true" || lowStock === true) {
      formattedProducts = formattedProducts.filter((p) => p.isLowStock);
    }

    return {
      total,
      products: formattedProducts,
      page: pageNum,
      limit: limitNum,
    };
  }

  /**
   * Get single product with details and recent movements
   */
  async getProductById(id) {
    const product = await prisma.product.findUnique({
      where: { id: Number(id) },
      include: {
        category: true,
        movements: {
          take: 5,
          orderBy: { createdAt: "desc" },
          include: {
            user: {
              select: { id: true, name: true, email: true },
            },
          },
        },
        _count: {
          select: { movements: true },
        },
      },
    });

    if (!product) {
      throw new AppError("Produto não encontrado.", 404);
    }

    return {
      ...product,
      price: Number(product.price),
      isLowStock: product.quantity <= product.minStock,
    };
  }

  /**
   * Create a new product
   */
  async createProduct({ name, description, sku, price, quantity = 0, minStock = 5, categoryId }) {
    const trimmedSku = sku.trim().toUpperCase();

    // Verify unique SKU
    const existingSku = await prisma.product.findUnique({
      where: { sku: trimmedSku },
    });

    if (existingSku) {
      throw new AppError("Já existe um produto cadastrado com este SKU.", 409);
    }

    // Verify category exists
    const category = await prisma.category.findUnique({
      where: { id: Number(categoryId) },
    });

    if (!category) {
      throw new AppError("A categoria especificada não existe.", 404);
    }

    const product = await prisma.product.create({
      data: {
        name: name.trim(),
        description: description ? description.trim() : null,
        sku: trimmedSku,
        price: Number(price),
        quantity: Number(quantity),
        minStock: Number(minStock),
        categoryId: Number(categoryId),
      },
      include: {
        category: {
          select: { id: true, name: true },
        },
      },
    });

    return {
      ...product,
      price: Number(product.price),
      isLowStock: product.quantity <= product.minStock,
    };
  }

  /**
   * Update an existing product
   */
  async updateProduct(id, { name, description, sku, price, minStock, categoryId }) {
    const productId = Number(id);

    const existingProduct = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!existingProduct) {
      throw new AppError("Produto não encontrado para atualização.", 404);
    }

    const updateData = {};

    if (name) updateData.name = name.trim();
    if (description !== undefined) {
      updateData.description = description ? description.trim() : null;
    }

    if (sku) {
      const trimmedSku = sku.trim().toUpperCase();
      if (trimmedSku !== existingProduct.sku) {
        const skuTaken = await prisma.product.findUnique({
          where: { sku: trimmedSku },
        });
        if (skuTaken) {
          throw new AppError("O novo SKU informado já pertence a outro produto.", 409);
        }
        updateData.sku = trimmedSku;
      }
    }

    if (price !== undefined) {
      updateData.price = Number(price);
    }

    if (minStock !== undefined) {
      updateData.minStock = Number(minStock);
    }

    if (categoryId !== undefined) {
      const category = await prisma.category.findUnique({
        where: { id: Number(categoryId) },
      });
      if (!category) {
        throw new AppError("A nova categoria especificada não existe.", 404);
      }
      updateData.categoryId = Number(categoryId);
    }

    const updated = await prisma.product.update({
      where: { id: productId },
      data: updateData,
      include: {
        category: {
          select: { id: true, name: true },
        },
      },
    });

    return {
      ...updated,
      price: Number(updated.price),
      isLowStock: updated.quantity <= updated.minStock,
    };
  }

  /**
   * Delete a product
   * Rule: Evitar exclusão de produtos que possuam histórico de movimentações.
   */
  async deleteProduct(id) {
    const productId = Number(id);

    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: {
        _count: {
          select: { movements: true },
        },
      },
    });

    if (!product) {
      throw new AppError("Produto não encontrado para exclusão.", 404);
    }

    if (product._count.movements > 0) {
      throw new AppError(
        `Não é permitida a exclusão deste produto pois ele possui ${product._count.movements} movimentação(ões) registrada(s) no histórico.`,
        400
      );
    }

    await prisma.product.delete({
      where: { id: productId },
    });

    return { id: productId, message: "Produto excluído com sucesso." };
  }

  /**
   * Low stock alerts
   * Returns all products where current stock <= minimum stock threshold
   */
  async getLowStockAlerts() {
    // Products where quantity <= minStock
    // Using Prisma query and filtering or raw comparison
    const products = await prisma.product.findMany({
      orderBy: { quantity: "asc" },
      include: {
        category: {
          select: { id: true, name: true },
        },
      },
    });

    const lowStockProducts = products
      .filter((p) => p.quantity <= p.minStock)
      .map((p) => {
        const deficiency = Math.max(0, p.minStock - p.quantity);
        const alertLevel = p.quantity === 0 ? "CRÍTICO (ZERADO)" : "BAIXO ESTOQUE";

        return {
          id: p.id,
          name: p.name,
          sku: p.sku,
          price: Number(p.price),
          quantity: p.quantity,
          minStock: p.minStock,
          deficiency,
          alertLevel,
          category: p.category.name,
        };
      });

    return {
      totalAlerts: lowStockProducts.length,
      alerts: lowStockProducts,
    };
  }
}

module.exports = new ProductService();
