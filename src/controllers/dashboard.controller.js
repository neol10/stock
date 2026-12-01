const dashboardService = require("../services/dashboard.service");
const catchAsync = require("../utils/catchAsync");
const response = require("../utils/response");

class DashboardController {
  getStats = catchAsync(async (req, res) => {
    const stats = await dashboardService.getMetrics();
    return response.success(res, stats, "Indicadores do dashboard recuperados com sucesso.");
  });
}

module.exports = new DashboardController();
