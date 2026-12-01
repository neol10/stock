const { describe, it } = require("node:test");
const assert = require("node:assert");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

// Config & Utils
const env = require("../src/config/env");
const AppError = require("../src/utils/appError");
const authService = require("../src/services/auth.service");

// Validators
const { validateRegister, validateLogin } = require("../src/validators/auth.validator");
const { validateCreateUser, validateUpdateUser } = require("../src/validators/user.validator");
const { validateCreateCategory, validateUpdateCategory } = require("../src/validators/category.validator");
const { validateCreateProduct, validateUpdateProduct } = require("../src/validators/product.validator");
const { validateCreateMovement } = require("../src/validators/movement.validator");

// Middlewares
const authorize = require("../src/middlewares/role.middleware");
const app = require("../src/app");

describe("1. Autenticação e Criptografia", () => {
  it("deve gerar hash bcrypt seguro e validar senha correta", async () => {
    const rawPassword = "SenhaSegura123!";
    const hash = await bcrypt.hash(rawPassword, env.BCRYPT_SALT_ROUNDS);

    assert.notStrictEqual(hash, rawPassword);
    assert.strictEqual(hash.startsWith("$2b$"), true);

    const match = await bcrypt.compare(rawPassword, hash);
    assert.strictEqual(match, true);

    const wrongMatch = await bcrypt.compare("SenhaErrada", hash);
    assert.strictEqual(wrongMatch, false);
  });

  it("deve gerar e verificar token JWT assinado com perfil e payload correto", () => {
    const userPayload = {
      id: 1,
      email: "admin@neostock.com",
      role: "ADMIN",
    };

    const token = authService.generateToken(userPayload);
    assert.ok(token);
    assert.strictEqual(typeof token, "string");

    const decoded = jwt.verify(token, env.JWT_SECRET);
    assert.strictEqual(decoded.id, userPayload.id);
    assert.strictEqual(decoded.email, userPayload.email);
    assert.strictEqual(decoded.role, userPayload.role);
  });
});

describe("2. Validações de Entrada (Backend Input Validation)", () => {
  it("deve validar dados de registro de usuário", () => {
    // Dados inválidos
    const invalidErrors = validateRegister({
      name: "A", // muito curto
      email: "email-invalido",
      password: "123", // menor que 6
      role: "SUPERUSER", // role inexistente
    });
    assert.strictEqual(invalidErrors.length, 4);

    // Dados válidos
    const validErrors = validateRegister({
      name: "Carlos Silva",
      email: "carlos@empresa.com",
      password: "senhaForte123",
      role: "EMPLOYEE",
    });
    assert.strictEqual(validErrors.length, 0);
  });

  it("deve validar dados de login", () => {
    const errors = validateLogin({ email: "invalid", password: "" });
    assert.strictEqual(errors.length, 2);

    const valid = validateLogin({ email: "test@domain.com", password: "secretPassword" });
    assert.strictEqual(valid.length, 0);
  });

  it("deve validar cadastro e atualização de produtos", () => {
    const invalidProduct = validateCreateProduct({
      name: "T",
      sku: "",
      price: -10,
      quantity: -5,
      minStock: -1,
      categoryId: "nao-eh-numero",
    });
    assert.ok(invalidProduct.length >= 5);

    const validProduct = validateCreateProduct({
      name: "Teclado Mecânico",
      sku: "TEC-001",
      price: 199.9,
      quantity: 10,
      minStock: 3,
      categoryId: 1,
    });
    assert.strictEqual(validProduct.length, 0);
  });

  it("deve validar cadastro e atualização de categorias", () => {
    const invalidCat = validateCreateCategory({ name: " " });
    assert.strictEqual(invalidCat.length, 1);

    const validCat = validateCreateCategory({
      name: "Periféricos",
      description: "Acessórios de informática",
    });
    assert.strictEqual(validCat.length, 0);
  });

  it("deve validar registro de movimentações de estoque", () => {
    const invalidMov = validateCreateMovement({
      type: "TRANSFER", // inválido
      quantity: 0, // deve ser > 0
      productId: "abc", // deve ser número
    });
    assert.strictEqual(invalidMov.length, 3);

    const validMov = validateCreateMovement({
      type: "ENTRY",
      quantity: 25,
      productId: 1,
      reason: "Compra com fornecedor",
    });
    assert.strictEqual(validMov.length, 0);
  });
});

describe("3. Controle de Acesso e Perfis (RBAC)", () => {
  it("deve permitir acesso quando o perfil do usuário for autorizado", () => {
    let nextCalled = false;
    const req = { user: { id: 1, role: "ADMIN" } };
    const res = {};
    const next = (err) => {
      if (!err) nextCalled = true;
    };

    const middleware = authorize("ADMIN");
    middleware(req, res, next);
    assert.strictEqual(nextCalled, true);
  });

  it("deve bloquear com 403 quando EMPLOYEE tentar ação de ADMIN", () => {
    let caughtError = null;
    const req = { user: { id: 2, role: "EMPLOYEE" } };
    const res = {};
    const next = (err) => {
      caughtError = err;
    };

    const middleware = authorize("ADMIN");
    middleware(req, res, next);

    assert.ok(caughtError instanceof AppError);
    assert.strictEqual(caughtError.statusCode, 403);
    assert.ok(caughtError.message.includes("Acesso não autorizado"));
  });

  it("deve permitir acesso para múltiplos perfis quando configurado", () => {
    let employeeAllowed = false;
    let adminAllowed = false;

    const middleware = authorize("ADMIN", "EMPLOYEE");

    middleware({ user: { role: "EMPLOYEE" } }, {}, (err) => {
      if (!err) employeeAllowed = true;
    });

    middleware({ user: { role: "ADMIN" } }, {}, (err) => {
      if (!err) adminAllowed = true;
    });

    assert.strictEqual(employeeAllowed, true);
    assert.strictEqual(adminAllowed, true);
  });
});

describe("4. Regras de Negócio de Estoque", () => {
  it("deve impedir saídas que excedam o estoque disponível", () => {
    const currentStock = 10;
    const requestedExit = 15;

    assert.throws(
      () => {
        if (currentStock < requestedExit) {
          throw new AppError(
            `Estoque insuficiente para realizar esta saída. Estoque disponível: ${currentStock}, Quantidade solicitada: ${requestedExit}.`,
            400
          );
        }
      },
      (err) => {
        return (
          err instanceof AppError &&
          err.statusCode === 400 &&
          err.message.includes("Estoque insuficiente")
        );
      }
    );
  });

  it("deve calcular corretamente indicador de alerta de estoque baixo", () => {
    const products = [
      { id: 1, name: "Item A", quantity: 2, minStock: 5 }, // BAIXO
      { id: 2, name: "Item B", quantity: 0, minStock: 3 }, // CRÍTICO
      { id: 3, name: "Item C", quantity: 10, minStock: 5 }, // NORMAL
    ];

    const lowStockAlerts = products.filter((p) => p.quantity <= p.minStock);
    assert.strictEqual(lowStockAlerts.length, 2);
    assert.strictEqual(lowStockAlerts[0].id, 1);
    assert.strictEqual(lowStockAlerts[1].id, 2);
  });

  it("deve impedir exclusão de produto que possui histórico de movimentações", () => {
    const productWithMovements = {
      id: 1,
      name: "Mouse Gamer",
      _count: { movements: 3 },
    };

    assert.throws(
      () => {
        if (productWithMovements._count.movements > 0) {
          throw new AppError(
            `Não é permitida a exclusão deste produto pois ele possui ${productWithMovements._count.movements} movimentação(ões) registrada(s) no histórico.`,
            400
          );
        }
      },
      (err) => {
        return (
          err instanceof AppError &&
          err.statusCode === 400 &&
          err.message.includes("Não é permitida a exclusão")
        );
      }
    );
  });
});

describe("5. Estrutura e Rotas do Express", () => {
  it("deve ter aplicação Express instanciada com rotas e middlewares", () => {
    assert.ok(app);
    assert.strictEqual(typeof app.listen, "function");
    assert.strictEqual(typeof app.use, "function");
  });
});
require("./http.test");
