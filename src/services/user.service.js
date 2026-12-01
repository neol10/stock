const bcrypt = require("bcrypt");
const prisma = require("../config/database");
const env = require("../config/env");
const AppError = require("../utils/appError");

class UserService {
  async listUsers({ page = 1, limit = 10, search = "", role }) {
    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.max(1, parseInt(limit, 10));
    const skip = (pageNum - 1) * limitNum;

    const where = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
      ];
    }

    if (role && ["ADMIN", "EMPLOYEE"].includes(role)) {
      where.role = role;
    }

    const [total, users] = await Promise.all([
      prisma.user.count({ where }),
      prisma.user.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          createdAt: true,
          updatedAt: true,
          _count: {
            select: { movements: true },
          },
        },
      }),
    ]);

    return { total, users, page: pageNum, limit: limitNum };
  }

  async getUserById(id) {
    const user = await prisma.user.findUnique({
      where: { id: Number(id) },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: { movements: true },
        },
      },
    });

    if (!user) {
      throw new AppError("Usuário não encontrado.", 404);
    }

    return user;
  }

  async createUser({ name, email, password, role = "EMPLOYEE" }) {
    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      throw new AppError("Já existe um usuário cadastrado com este e-mail.", 409);
    }

    const hashedPassword = await bcrypt.hash(password, env.BCRYPT_SALT_ROUNDS);

    return prisma.user.create({
      data: {
        name: name.trim(),
        email: normalizedEmail,
        password: hashedPassword,
        role,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });
  }

  async updateUser(id, { name, email, password, role }) {
    const userId = Number(id);

    const existingUser = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!existingUser) {
      throw new AppError("Usuário não encontrado para atualização.", 404);
    }

    const updateData = {};

    if (name) updateData.name = name.trim();

    if (email) {
      const normalizedEmail = email.trim().toLowerCase();
      if (normalizedEmail !== existingUser.email) {
        const emailTaken = await prisma.user.findUnique({
          where: { email: normalizedEmail },
        });
        if (emailTaken) {
          throw new AppError("O novo e-mail já está em uso por outro usuário.", 409);
        }
        updateData.email = normalizedEmail;
      }
    }

    if (password) {
      updateData.password = await bcrypt.hash(password, env.BCRYPT_SALT_ROUNDS);
    }

    if (role && ["ADMIN", "EMPLOYEE"].includes(role)) {
      updateData.role = role;
    }

    return prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        updatedAt: true,
      },
    });
  }

  async deleteUser(id, currentUserId) {
    const userId = Number(id);

    if (userId === currentUserId) {
      throw new AppError("Não é permitido excluir o próprio usuário logado.", 400);
    }

    const existingUser = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        _count: {
          select: { movements: true },
        },
      },
    });

    if (!existingUser) {
      throw new AppError("Usuário não encontrado para exclusão.", 404);
    }

    if (existingUser._count.movements > 0) {
      throw new AppError(
        "Não é possível excluir este usuário pois ele possui histórico de movimentações vinculadas.",
        400
      );
    }

    await prisma.user.delete({
      where: { id: userId },
    });

    return { id: userId, message: "Usuário excluído com sucesso." };
  }
}

module.exports = new UserService();
