const { describe, it, before, after } = require("node:test");
const assert = require("node:assert");
const http = require("node:http");
const app = require("../src/app");

describe("6. Testes de Integração HTTP (Endpoints da API)", () => {
  let server;
  let baseUrl;

  before(async () => {
    return new Promise((resolve) => {
      server = http.createServer(app);
      server.listen(0, () => {
        const port = server.address().port;
        baseUrl = `http://localhost:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    return new Promise((resolve) => {
      server.close(resolve);
    });
  });

  it("GET / - Deve retornar informações sobre a API", async () => {
    const res = await fetch(`${baseUrl}/`);
    const data = await res.json();

    assert.strictEqual(res.status, 200);
    assert.strictEqual(data.name, "NEO STOCK API");
    assert.strictEqual(data.version, "1.0.0");
  });

  it("GET /api/health - Deve retornar status de saúde da aplicação", async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    const data = await res.json();

    assert.strictEqual(res.status, 200);
    assert.strictEqual(data.status, "success");
    assert.ok(data.message.includes("operacional"));
  });

  it("GET /api/rota-inexistente - Deve retornar erro 404 padronizado em JSON", async () => {
    const res = await fetch(`${baseUrl}/api/rota-inexistente`);
    const data = await res.json();

    assert.strictEqual(res.status, 404);
    assert.strictEqual(data.status, "fail");
    assert.ok(data.message.includes("não foi encontrada"));
  });

  it("POST /api/auth/register - Deve retornar 400 quando dados forem inválidos", async () => {
    const res = await fetch(`${baseUrl}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "",
        email: "email-invalido",
        password: "123",
      }),
    });
    const data = await res.json();

    assert.strictEqual(res.status, 400);
    assert.strictEqual(data.status, "fail");
    assert.ok(Array.isArray(data.details));
    assert.ok(data.details.length >= 3);
  });

  it("POST /api/auth/login - Deve retornar 400 para requisição sem credenciais", async () => {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    const data = await res.json();

    assert.strictEqual(res.status, 400);
    assert.strictEqual(data.status, "fail");
    assert.ok(Array.isArray(data.details));
  });

  it("GET /api/products - Deve rejeitar com 401 quando rota protegida for acessada sem JWT", async () => {
    const res = await fetch(`${baseUrl}/api/products`);
    const data = await res.json();

    assert.strictEqual(res.status, 401);
    assert.strictEqual(data.status, "fail");
    assert.ok(data.message.includes("Acesso negado. Token"));
  });

  it("POST /api/movements - Deve rejeitar com 401 quando requisição de movimentação for sem autenticação", async () => {
    const res = await fetch(`${baseUrl}/api/movements`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "ENTRY",
        quantity: 10,
        productId: 1,
      }),
    });
    const data = await res.json();

    assert.strictEqual(res.status, 401);
    assert.strictEqual(data.status, "fail");
  });

  it("GET /api/dashboard - Deve rejeitar com 401 quando painel for acessado sem autenticação", async () => {
    const res = await fetch(`${baseUrl}/api/dashboard`);
    const data = await res.json();

    assert.strictEqual(res.status, 401);
    assert.strictEqual(data.status, "fail");
  });
});
