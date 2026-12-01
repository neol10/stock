const authService = require("../services/auth.service");
const catchAsync = require("../utils/catchAsync");
const response = require("../utils/response");

class AuthController {
  register = catchAsync(async (req, res) => {
    const { name, email, password, role } = req.body;
    // By default, public self-registration generates EMPLOYEE, unless an ADMIN is calling this endpoint or specific role permitted
    const assignedRole = req.user?.role === "ADMIN" && role ? role : "EMPLOYEE";

    const result = await authService.register({
      name,
      email,
      password,
      role: assignedRole,
    });

    return response.created(res, result, "Usuário registrado com sucesso.");
  });

  login = catchAsync(async (req, res) => {
    const { email, password } = req.body;
    const result = await authService.login({ email, password });
    return response.success(res, result, "Login efetuado com sucesso.");
  });

  getProfile = catchAsync(async (req, res) => {
    const profile = await authService.getProfile(req.user.id);
    return response.success(res, profile, "Perfil carregado com sucesso.");
  });
}

module.exports = new AuthController();
