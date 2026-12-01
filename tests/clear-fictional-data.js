const prisma = require("../src/config/database");

async function clearFictionalData() {
  console.log("Removendo todos os dados ficticios do banco Neon...");

  // 1. Remover todas as movimentacoes de estoque
  const deletedMovements = await prisma.movement.deleteMany({});
  console.log(`- Movimentacoes removidas: ${deletedMovements.count}`);

  // 2. Remover todos os produtos ficticios
  const deletedProducts = await prisma.product.deleteMany({});
  console.log(`- Produtos ficticios removidos: ${deletedProducts.count}`);

  console.log("Banco de dados limpo com sucesso! Nao ha mais dados ficticios.");
}

clearFictionalData()
  .catch((e) => {
    console.error("Erro ao limpar dados:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
