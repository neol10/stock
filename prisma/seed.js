const bcrypt = require("bcrypt");
const prisma = require("../src/config/database");

async function main() {
  console.log("Iniciando seed do banco de dados NEO STOCK (somente contas oficiais e categorias)...");

  // 1. Create default admin and employee accounts
  const passwordHashAdmin = await bcrypt.hash("admin123", 10);
  const passwordHashEmployee = await bcrypt.hash("user123", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@neostock.com" },
    update: {},
    create: {
      name: "Administrador do Sistema",
      email: "admin@neostock.com",
      password: passwordHashAdmin,
      role: "ADMIN",
    },
  });

  const employee = await prisma.user.upsert({
    where: { email: "operador@neostock.com" },
    update: {},
    create: {
      name: "Operador de Estoque",
      email: "operador@neostock.com",
      password: passwordHashEmployee,
      role: "EMPLOYEE",
    },
  });

  console.log("Usuários do sistema configurados:");
  console.log(`- Admin: ${admin.email}`);
  console.log(`- Operador: ${employee.email}`);

  // 2. Create official Categories (sem produtos fictícios)
  await prisma.category.upsert({
    where: { name: "Eletrônicos" },
    update: {},
    create: {
      name: "Eletrônicos",
      description: "Equipamentos eletrônicos, placas e fontes",
    },
  });

  await prisma.category.upsert({
    where: { name: "Periféricos" },
    update: {},
    create: {
      name: "Periféricos",
      description: "Mouses, teclados, cabos e adaptadores",
    },
  });

  await prisma.category.upsert({
    where: { name: "Material de Escritório" },
    update: {},
    create: {
      name: "Material de Escritório",
      description: "Papéis, canetas, organizadores e insumos",
    },
  });

  console.log("Categorias oficiais configuradas.");
  console.log("Seed finalizado sem nenhum produto ou número fictício!");
}

main()
  .catch((e) => {
    console.error("Erro durante execução do seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
