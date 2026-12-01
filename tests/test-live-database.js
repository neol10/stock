const prisma = require("../src/config/database");
const authService = require("../src/services/auth.service");
const productService = require("../src/services/product.service");
const movementService = require("../src/services/movement.service");
const dashboardService = require("../src/services/dashboard.service");
const AppError = require("../src/utils/appError");

async function runLiveVerification() {
  console.log("=== INICIANDO TESTES REAIS NO NEON POSTGRESQL ===");

  try {
    // 1. Consulta real de Usuários
    console.log("\n1. Testando consulta de usuarios...");
    const users = await prisma.user.findMany({
      select: { id: true, name: true, email: true, role: true },
    });
    console.log(`Sucesso: ${users.length} usuarios encontrados no Neon:`);
    users.forEach((u) => console.log(`   - [${u.role}] ${u.name} (${u.email})`));

    // 2. Consulta real de Categorias
    console.log("\n2. Testando consulta de categorias...");
    const categories = await prisma.category.findMany({
      include: { _count: { select: { products: true } } },
    });
    console.log(`Sucesso: ${categories.length} categorias cadastradas:`);
    categories.forEach((c) =>
      console.log(`   - ${c.name} (${c._count.products} produtos vinculados)`)
    );

    // 3. Consulta real de Produtos com Service
    console.log("\n3. Testando listagem e filtros de produtos via ProductService...");
    const productResult = await productService.listProducts({ page: 1, limit: 10 });
    console.log(`Sucesso: ${productResult.total} produtos listados:`);
    productResult.products.forEach((p) =>
      console.log(
        `   - ${p.name} | SKU: ${p.sku} | Preco: R$ ${p.price.toFixed(2)} | Estoque: ${p.quantity} | Baixo: ${p.isLowStock}`
      )
    );

    // 4. Teste de login real via AuthService
    console.log("\n4. Testando autenticacao e login real via AuthService...");
    const authResult = await authService.login({
      email: "admin@neostock.com",
      password: "admin123",
    });
    console.log("Sucesso: Login validado e token JWT gerado para:", authResult.user.name);

    // 5. Teste de Transacao Real de Movimentacao (Entrada)
    console.log("\n5. Testando registro de movimentacao real de ENTRADA (transacao atomica)...");
    const targetProduct = productResult.products[0];
    const initialQty = targetProduct.quantity;

    const entryResult = await movementService.createMovement({
      type: "ENTRY",
      quantity: 5,
      reason: "Carga de teste no Neon",
      productId: targetProduct.id,
      userId: authResult.user.id,
    });

    console.log(
      `Sucesso: Estoque anterior: ${initialQty} -> Novo estoque: ${entryResult.product.currentQuantity}`
    );

    // 6. Teste de Regra de Negocio: Bloqueio de Saida Superior ao Estoque
    console.log("\n6. Testando bloqueio de saida excessiva (Regra de Negocio)...");
    let blocked = false;
    try {
      await movementService.createMovement({
        type: "EXIT",
        quantity: 99999,
        reason: "Tentativa de saida excessiva",
        productId: targetProduct.id,
        userId: authResult.user.id,
      });
    } catch (err) {
      if (err instanceof AppError && err.statusCode === 400) {
        blocked = true;
        console.log(`Sucesso: Saida excessiva bloqueada com erro 400: "${err.message}"`);
      } else {
        throw err;
      }
    }

    if (!blocked) {
      throw new Error("FALHA: A saida excessiva nao foi bloqueada!");
    }

    // 7. Teste de Dashboard Real
    console.log("\n7. Testando calculo de indicadores do Dashboard no Neon...");
    const metrics = await dashboardService.getMetrics();
    console.log("Sucesso: Metricas calculadas com base no banco real:");
    console.log(`   - Total de produtos: ${metrics.overview.totalProducts}`);
    console.log(`   - Unidades totais em estoque: ${metrics.overview.totalStockUnits}`);
    console.log(`   - Valor total do inventario: R$ ${metrics.overview.totalInventoryValue.toFixed(2)}`);
    console.log(`   - Alertas de estoque baixo: ${metrics.stockAlerts.lowStockCount}`);
    console.log(`   - Total de movimentacoes registradas: ${metrics.movementsSummary.totalMovements}`);

    console.log("\n=== TODOS OS TESTES REAIS NO NEON FORAM CONCLUIDOS COM EXITO! ===");
  } catch (error) {
    console.error("ERRO durante testes reais:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

runLiveVerification();
