const prisma = require("../config/database");
const AppError = require("../utils/appError");

class CategoryService {
  async listCategories() {
    const categories = await prisma.category.findMany({
      orderBy: { name: "asc" },
      include: {
        _count: {
          select: { products: true },
        },
      },
    });

    return categories;
  }

  async getCategoryById(id) {
    const category = await prisma.category.findUnique({
      where: { id: Number(id) },
      include: {
        products: {
          select: {
            id: true,
            name: true,
            sku: true,
            price: true,
            quantity: true,
            minStock: true,
          },
        },
        _count: {
          select: { products: true },
        },
      },
    });

    if (!category) {
      throw new AppError("Categoria não encontrada.", 404);
    }

    return category;
  }

  async createCategory({ name, description }) {
    const trimmedName = name.trim();

    const existing = await prisma.category.findUnique({
      where: { name: trimmedName },
    });

    if (existing) {
      throw new AppError("Já existe uma categoria cadastrada com este nome.", 409);
    }

    return prisma.category.create({
      data: {
        name: trimmedName,
        description: description ? description.trim() : null,
      },
    });
  }

  async updateCategory(id, { name, description }) {
    const categoryId = Number(id);

    const existing = await prisma.category.findUnique({
      where: { id: categoryId },
    });

    if (!existing) {
      throw new AppError("Categoria não encontrada para atualização.", 404);
    }

    const updateData = {};

    if (name) {
      const trimmedName = name.trim();
      if (trimmedName.toLowerCase() !== existing.name.toLowerCase()) {
        const duplicate = await prisma.category.findUnique({
          where: { name: trimmedName },
        });
        if (duplicate) {
          throw new AppError("Já existe uma categoria com este nome.", 409);
        }
      }
      updateData.name = trimmedName;
    }

    if (description !== undefined) {
      updateData.description = description ? description.trim() : null;
    }

    return prisma.category.update({
      where: { id: categoryId },
      data: updateData,
    });
  }

  async deleteCategory(id) {
    const categoryId = Number(id);

    const category = await prisma.category.findUnique({
      where: { id: categoryId },
      include: {
        _count: {
          select: { products: true },
        },
      },
    });

    if (!category) {
      throw new AppError("Categoria não encontrada para exclusão.", 404);
    }

    if (category._count.products > 0) {
      throw new AppError(
        `Não é possível excluir a categoria pois existem ${category._count.products} produto(s) associado(s) a ela.`,
        400
      );
    }

    await prisma.category.delete({
      where: { id: categoryId },
    });

    return { id: categoryId, message: "Categoria removida com sucesso." };
  }
}

module.exports = new CategoryService();
