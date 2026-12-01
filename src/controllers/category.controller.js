const categoryService = require("../services/category.service");
const catchAsync = require("../utils/catchAsync");
const response = require("../utils/response");

class CategoryController {
  list = catchAsync(async (req, res) => {
    const categories = await categoryService.listCategories();
    return response.success(res, categories, "Categorias listadas com sucesso.");
  });

  getById = catchAsync(async (req, res) => {
    const category = await categoryService.getCategoryById(req.params.id);
    return response.success(res, category, "Categoria recuperada com sucesso.");
  });

  create = catchAsync(async (req, res) => {
    const { name, description } = req.body;
    const category = await categoryService.createCategory({ name, description });
    return response.created(res, category, "Categoria criada com sucesso.");
  });

  update = catchAsync(async (req, res) => {
    const { name, description } = req.body;
    const updated = await categoryService.updateCategory(req.params.id, { name, description });
    return response.success(res, updated, "Categoria atualizada com sucesso.");
  });

  delete = catchAsync(async (req, res) => {
    const result = await categoryService.deleteCategory(req.params.id);
    return response.success(res, result, "Categoria removida com sucesso.");
  });
}

module.exports = new CategoryController();
