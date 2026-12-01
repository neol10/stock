const app = require("./app");
const env = require("./config/env");
const prisma = require("./config/database");

const server = app.listen(env.PORT, () => {
  console.log(`=========================================`);
  console.log(`🚀 NEO STOCK BACKEND INICIADO`);
  console.log(`📡 Porta: ${env.PORT}`);
  console.log(`🔧 Ambiente: ${env.NODE_ENV}`);
  console.log(`🔗 Health Check: http://localhost:${env.PORT}/api/health`);
  console.log(`=========================================`);
});

// Graceful shutdown handling
const gracefulShutdown = async (signal) => {
  console.log(`\nRecebido sinal de encerramento (${signal}). Encerrando conexões...`);
  server.close(async () => {
    try {
      await prisma.$disconnect();
      console.log("Conexão com Prisma desconectada.");
      process.exit(0);
    } catch (err) {
      console.error("Erro ao desconectar do banco de dados:", err);
      process.exit(1);
    }
  });
};

process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => gracefulShutdown("SIGINT"));

process.on("unhandledRejection", (err) => {
  console.error("UNHANDLED REJECTION! 💥 Detalhes:", err);
});

process.on("uncaughtException", (err) => {
  console.error("UNCAUGHT EXCEPTION! 💥 Detalhes:", err);
  process.exit(1);
});

module.exports = server;
