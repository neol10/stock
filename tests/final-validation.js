const prisma = require("../src/config/database");
const authService = require("../src/services/auth.service");
const categoryService = require("../src/services/category.service");
const productService = require("../src/services/product.service");
const movementService = require("../src/services/movement.service");
const AppError = require("../src/utils/appError");

async function runFinalValidation() {
  console.log("=========================================================");
  console.log("   INICIANDO TESTES COMPLETOS DE FINALIZAÇÃO NO NEON    ");
  console.log("=========================================================");

  const results = {
    connection: false,
    migrations: true, // confirmed in previous step
    seed: true,       // confirmed in previous step
    queries: false,
    authDevUsers: false,
    crudCategories: false,
    crudProducts: false,
    crudMovements: false,
    exitRuleEnforced: false,
    historyPreservation: false,
  };

  try {
    // 1. Consultas reais no banco
    console.log("\n[ITEM 4] Testando consultas reais no banco de dados...");
    const [userCount, catCount, prodCount, movCount] = await Promise.all([
      prisma.user.count(),
      prisma.category.count(),
      prisma.product.count(),
      prisma.movement.count(),
    ]);

    console.log(`- Usuários cadastrados: ${userCount}`);
    console.log(`- Categorias cadastradas: ${catCount}`);
    console.log(`- Produtos cadastrados: ${prodCount}`);
    console.log(`- Movimentações cadastradas: ${movCount}`);

    if (userCount >= 2 && catCount >= 3 && prodCount >= 3) {
      results.queries = true;
      console.log("✔ Consultas reais validadas com sucesso.");
    } else {
      throw new Error("Contagem de dados abaixo do esperado pelo seed.");
    }

    // 2. Teste de login com os usuários de desenvolvimento
    console.log("\n[ITEM 5] Testando login dos usuários de desenvolvimento...");
    const adminLogin = await authService.login({
      email: "admin@neostock.com",
      password: "admin123",
    });
    console.log(`✔ Login ADMIN bem-sucedido: ${adminLogin.user.name} (${adminLogin.user.role}) - Token gerado`);

    const employeeLogin = await authService.login({
      email: "operador@neostock.com",
      password: "user123",
    });
    console.log(`✔ Login EMPLOYEE bem-sucedido: ${employeeLogin.user.name} (${employeeLogin.user.role}) - Token gerado`);

    // Teste de senha inválida
    let invalidCaught = false;
    try {
      await authService.login({
        email: "admin@neostock.com",
        password: "senha_totalmente_errada",
      });
    } catch (err) {
      if (err instanceof AppError && err.statusCode === 401) {
        invalidCaught = true;
      }
    }

    if (invalidCaught) {
      console.log("✔ Rejeição de senha inválida validada (401 Unauthorized).");
      results.authDevUsers = true;
    } else {
      throw new Error("Falha: senha inválida não foi rejeitada.");
    }

    // 3. Verificação de CRUD de Categorias
    console.log("\n[ITEM 6 - Parte A] Testando CRUD completo de Categorias no Neon...");
    const timestamp = Date.now();
    const newCat = await categoryService.createCategory({
      name: `Cat Teste ${timestamp}`,
      description: "Categoria criada para teste de persistência",
    });
    console.log(`✔ Categoria criada: ID ${newCat.id} - ${newCat.name}`);

    const retrievedCat = await categoryService.getCategoryById(newCat.id);
    if (retrievedCat.name !== newCat.name) throw new Error("Erro na consulta da categoria criada.");
    console.log(`✔ Categoria recuperada por ID: ${retrievedCat.name}`);

    const updatedCat = await categoryService.updateCategory(newCat.id, {
      name: `Cat Atualizada ${timestamp}`,
      description: "Descrição devidamente atualizada",
    });
    console.log(`✔ Categoria atualizada: ${updatedCat.name}`);
    results.crudCategories = true;

    // 4. Verificação de CRUD de Produtos
    console.log("\n[ITEM 6 - Parte B] Testando CRUD completo de Produtos no Neon...");
    const newProd = await productService.createProduct({
      name: `Produto Teste ${timestamp}`,
      description: "Item de teste para validação de persistência",
      sku: `SKU-TST-${timestamp}`,
      price: 150.0,
      quantity: 20,
      minStock: 5,
      categoryId: newCat.id,
    });
    console.log(`✔ Produto criado: ID ${newProd.id} - ${newProd.name} (Estoque: ${newProd.quantity})`);

    const retrievedProd = await productService.getProductById(newProd.id);
    if (retrievedProd.sku !== newProd.sku) throw new Error("Erro na consulta do produto criado.");
    console.log(`✔ Produto consultado por ID com categoria associada: ${retrievedProd.category.name}`);

    const updatedProd = await productService.updateProduct(newProd.id, {
      name: `Produto Atualizado ${timestamp}`,
      price: 175.5,
    });
    console.log(`✔ Produto atualizado: ${updatedProd.name} (Novo Preço: R$ ${updatedProd.price.toFixed(2)})`);
    results.crudProducts = true;

    // 5. Verificação de Movimentações (Entrada e Saída)
    console.log("\n[ITEM 6 - Parte C] Testando persistência de Movimentações (Entrada e Saída)...");
    const entryMov = await movementService.createMovement({
      type: "ENTRY",
      quantity: 10,
      reason: "Entrada de teste",
      productId: newProd.id,
      userId: adminLogin.user.id,
    });
    console.log(`✔ Movimentação de ENTRADA registrada (+10 un). Estoque atual: ${entryMov.product.currentQuantity}`);
    if (entryMov.product.currentQuantity !== 30) throw new Error("Estoque após entrada incorreto.");

    const exitMov = await movementService.createMovement({
      type: "EXIT",
      quantity: 5,
      reason: "Saída de teste",
      productId: newProd.id,
      userId: employeeLogin.user.id,
    });
    console.log(`✔ Movimentação de SAÍDA registrada (-5 un). Estoque atual: ${exitMov.product.currentQuantity}`);
    if (exitMov.product.currentQuantity !== 25) throw new Error("Estoque após saída incorreto.");

    const movementList = await movementService.listMovements({
      productId: newProd.id,
    });
    console.log(`✔ Histórico de movimentações recuperado: ${movementList.total} registros para o produto.`);
    results.crudMovements = true;

    // 6. Teste da regra de preservação do histórico de movimentações
    console.log("\n[REQUISITO DE SEGURANÇA] Testando impedimento de exclusão de produto com movimentações...");
    let deletePrevented = false;
    try {
      await productService.deleteProduct(newProd.id);
    } catch (err) {
      if (err instanceof AppError && err.statusCode === 400) {
        deletePrevented = true;
        console.log(`✔ Exclusão de produto impedida com sucesso: "${err.message}"`);
      }
    }
    if (!deletePrevented) throw new Error("Falha: produto com movimentações foi excluído indevidamente!");
    results.historyPreservation = true;

    // 7. Teste de regra de saída superior ao estoque disponível
    console.log("\n[ITEM 7] Testando regra que impede saídas superiores ao estoque disponível...");
    const currentStock = exitMov.product.currentQuantity; // 25
    const excessiveQuantity = currentStock + 50; // 75
    let exitBlocked = false;

    try {
      await movementService.createMovement({
        type: "EXIT",
        quantity: excessiveQuantity,
        reason: "Tentativa forçada de saída maior que estoque",
        productId: newProd.id,
        userId: employeeLogin.user.id,
      });
    } catch (err) {
      if (err instanceof AppError && err.statusCode === 400) {
        exitBlocked = true;
        console.log(`✔ Saída excessiva bloqueada com sucesso (400 Bad Request):`);
        console.log(`   "${err.message}"`);
      }
    }

    if (!exitBlocked) throw new Error("Falha: sistema permitiu saída maior que o estoque!");

    // Conferir se o estoque não foi alterado após a tentativa inválida
    const checkProduct = await productService.getProductById(newProd.id);
    if (checkProduct.quantity === currentStock) {
      console.log(`✔ Estoque mantido intacto em ${checkProduct.quantity} unidades após a tentativa inválida.`);
      results.exitRuleEnforced = true;
    } else {
      throw new Error("Falha: o estoque foi alterado após tentativa inválida!");
    }

    // Limpeza do produto sem movimentação para testar deleção real
    console.log("\n[TESTE ADICIONAL] Testando exclusão de produto limpo e categoria...");
    const cleanProd = await productService.createProduct({
      name: `Produto Limpo ${timestamp}`,
      sku: `SKU-CLN-${timestamp}`,
      price: 50.0,
      quantity: 5,
      minStock: 2,
      categoryId: newCat.id,
    });
    const deleteResult = await productService.deleteProduct(cleanProd.id);
    console.log(`✔ Produto sem movimentações excluído com sucesso: ID ${deleteResult.id}`);

    // Limpeza das movimentações e produtos de teste criados neste runner
    await prisma.movement.deleteMany({ where: { productId: newProd.id } });
    await prisma.product.delete({ where: { id: newProd.id } });
    await categoryService.deleteCategory(newCat.id);
    console.log("✔ Dados temporários do teste final limpos com sucesso no Neon.");

    console.log("\n=========================================================");
    console.log("   TODAS AS 7 ETAPAS FORAM VALIDADAS COM SUCESSO!       ");
    console.log("=========================================================");

    return results;
  } catch (error) {
    console.error("\n❌ ERRO durante a validação final:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

runFinalValidation();
