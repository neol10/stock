require("dotenv").config();
const { Client } = require("pg");

async function checkConnection() {
  console.log("Testando conectividade direta com o Neon...");
  const directClient = new Client({
    connectionString: process.env.DIRECT_URL,
  });

  try {
    await directClient.connect();
    const res = await directClient.query("SELECT current_database(), current_user, version();");
    console.log("Conexao direta bem-sucedida!");
    console.log("Banco de dados:", res.rows[0].current_database);
    console.log("Usuario:", res.rows[0].current_user);
    console.log("Versao PostgreSQL:", res.rows[0].version.split(" ")[0] + " " + res.rows[0].version.split(" ")[1]);
    await directClient.end();
  } catch (err) {
    console.error("Erro na conexao direta:", err.message);
    process.exit(1);
  }

  console.log("\nTestando conectividade com pooler do Neon...");
  const poolClient = new Client({
    connectionString: process.env.DATABASE_URL,
  });

  try {
    await poolClient.connect();
    const resPool = await poolClient.query("SELECT 1 AS pool_check;");
    console.log("Conexao com pooler bem-sucedida! Resultado:", resPool.rows[0]);
    await poolClient.end();
  } catch (err) {
    console.error("Erro na conexao com pooler:", err.message);
    process.exit(1);
  }

  console.log("\nAmbas as conexoes ao Neon foram estabelecidas com sucesso!");
}

checkConnection();
