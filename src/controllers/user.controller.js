const userService = require("../services/user.service");
const catchAsync = require("../utils/catchAsync");
const response = require("../utils/response");

class UserController {
  list = catchAsync(async (req, res) => {
    const { page, limit, search, role } = req.query;
    const { total, users, page: currentPage, limit: currentLimit } =
      await userService.listUsers({ page, limit, search, role });

    return response.paginated(
      res,
      users,
      total,
      currentPage,
      currentLimit,
      "Lista de usuários recuperada com sucesso."
    );
  });

  getById = catchAsync(async (req, res) => {
    const user = await userService.getUserById(req.params.id);
    return response.success(res, user, "Usuário recuperado com sucesso.");
  });

  create = catchAsync(async (req, res) => {
    const { name, email, password, role } = req.body;
    const newUser = await userService.createUser({ name, email, password, role });
    return response.created(res, newUser, "Usuário criado com sucesso.");
  });

  update = catchAsync(async (req, res) => {
    const updatedUser = await userService.updateUser(req.params.id, req.body);
    return response.success(res, updatedUser, "Usuário atualizado com sucesso.");
  });

  delete = catchAsync(async (req, res) => {
    const result = await userService.deleteUser(req.params.id, req.user.id);
    return response.success(res, result, "Usuário excluído com sucesso.");
  });
}

module.exports = new UserController();
