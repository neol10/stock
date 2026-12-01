const productService = require("../services/product.service");
const catchAsync = require("../utils/catchAsync");
const response = require("../utils/response");

class ProductController {
  list = catchAsync(async (req, res) => {
    const {
      page,
      limit,
      search,
      categoryId,
      minPrice,
      maxPrice,
      lowStock,
      inStock,
      outOfStock,
      sortBy,
      sortOrder,
    } = req.query;

    const { total, products, page: currentPage, limit: currentLimit } =
      await productService.listProducts({
        page,
        limit,
        search,
        categoryId,
        minPrice,
        maxPrice,
        lowStock,
        inStock,
        outOfStock,
        sortBy,
        sortOrder,
      });

    return response.paginated(
      res,
      products,
      total,
      currentPage,
      currentLimit,
      "Produtos listados com sucesso."
    );
  });

  getById = catchAsync(async (req, res) => {
    const product = await productService.getProductById(req.params.id);
    return response.success(res, product, "Produto recuperado com sucesso.");
  });

  create = catchAsync(async (req, res) => {
    const product = await productService.createProduct(req.body);
    return response.created(res, product, "Produto cadastrado com sucesso.");
  });

  update = catchAsync(async (req, res) => {
    const updated = await productService.updateProduct(req.params.id, req.body);
    return response.success(res, updated, "Produto atualizado com sucesso.");
  });

  delete = catchAsync(async (req, res) => {
    const result = await productService.deleteProduct(req.params.id);
    return response.success(res, result, "Produto removido com sucesso.");
  });

  getLowStockAlerts = catchAsync(async (req, res) => {
    const alerts = await productService.getLowStockAlerts();
    return response.success(res, alerts, "Alertas de estoque baixo recuperados com sucesso.");
  });
}

module.exports = new ProductController();
