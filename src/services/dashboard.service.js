const prisma = require("../config/database");

class DashboardService {
  /**
   * Aggregates key performance metrics and inventory indicators
   */
  async getMetrics() {
    // 1. Fetch counts and aggregate data in parallel
    const [
      totalProducts,
      totalCategories,
      totalUsers,
      totalMovements,
      totalEntries,
      totalExits,
      allProducts,
      recentMovements,
      categoriesWithProducts,
    ] = await Promise.all([
      prisma.product.count(),
      prisma.category.count(),
      prisma.user.count(),
      prisma.movement.count(),
      prisma.movement.count({ where: { type: "ENTRY" } }),
      prisma.movement.count({ where: { type: "EXIT" } }),
      prisma.product.findMany({
        select: {
          id: true,
          name: true,
          sku: true,
          price: true,
          quantity: true,
          minStock: true,
          category: { select: { id: true, name: true } },
        },
      }),
      prisma.movement.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: {
          product: {
            select: { id: true, name: true, sku: true },
          },
          user: {
            select: { id: true, name: true, role: true },
          },
        },
      }),
      prisma.category.findMany({
        include: {
          products: {
            select: {
              price: true,
              quantity: true,
            },
          },
        },
      }),
    ]);

    // 2. Compute stock statistics
    let totalStockUnits = 0;
    let totalInventoryValue = 0;
    let lowStockCount = 0;
    let outOfStockCount = 0;
    const lowStockItems = [];

    for (const prod of allProducts) {
      const price = Number(prod.price);
      totalStockUnits += prod.quantity;
      totalInventoryValue += price * prod.quantity;

      if (prod.quantity === 0) {
        outOfStockCount++;
        lowStockCount++;
        lowStockItems.push({
          id: prod.id,
          name: prod.name,
          sku: prod.sku,
          quantity: prod.quantity,
          minStock: prod.minStock,
          category: prod.category.name,
          status: "CRÍTICO (ZERADO)",
        });
      } else if (prod.quantity <= prod.minStock) {
        lowStockCount++;
        lowStockItems.push({
          id: prod.id,
          name: prod.name,
          sku: prod.sku,
          quantity: prod.quantity,
          minStock: prod.minStock,
          category: prod.category.name,
          status: "BAIXO ESTOQUE",
        });
      }
    }

    // Sort low stock by most critical
    lowStockItems.sort((a, b) => a.quantity - b.quantity);

    // 3. Category distribution overview
    const categoryDistribution = categoriesWithProducts.map((cat) => {
      const productCount = cat.products.length;
      let units = 0;
      let value = 0;

      for (const p of cat.products) {
        units += p.quantity;
        value += Number(p.price) * p.quantity;
      }

      return {
        id: cat.id,
        name: cat.name,
        productsCount: productCount,
        stockUnits: units,
        totalValue: Number(value.toFixed(2)),
      };
    });

    return {
      overview: {
        totalProducts,
        totalCategories,
        totalUsers,
        totalStockUnits,
        totalInventoryValue: Number(totalInventoryValue.toFixed(2)),
      },
      stockAlerts: {
        lowStockCount,
        outOfStockCount,
        criticalItems: lowStockItems.slice(0, 5),
      },
      movementsSummary: {
        totalMovements,
        totalEntries,
        totalExits,
      },
      categoryDistribution,
      recentMovements,
    };
  }
}

module.exports = new DashboardService();
