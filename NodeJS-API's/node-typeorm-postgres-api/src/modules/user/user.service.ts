import { AppError } from "../../common/errors/AppError";
import { normalizePagination } from "../../common/utils/pagination";
import { CreateUserDto, UpdateUserDto } from "./user.dto";
import { userRepository } from "./user.repository";

export class UserService {
  async createUser(payload: CreateUserDto) {
    const existingUser = await userRepository.findOne({
      where: { email: payload.email }
    });

    if (existingUser) {
      throw new AppError("User with this email already exists", 409);
    }

    const user = userRepository.create(payload);
    return userRepository.save(user);
  }

  async getUsers(page?: unknown, limit?: unknown) {
    const pagination = normalizePagination(page, limit);

    const [items, total] = await userRepository.findAndCount({
      skip: pagination.skip,
      take: pagination.limit,
      order: { createdAt: "DESC" }
    });

    return {
      items,
      page: pagination.page,
      limit: pagination.limit,
      total
    };
  }

  async getUserById(id: string) {
    const user = await userRepository.findOne({
      where: { id }
    });

    if (!user) {
      throw new AppError("User not found", 404);
    }

    return user;
  }

  async updateUser(id: string, payload: UpdateUserDto) {
    const user = await this.getUserById(id);
    Object.assign(user, payload);

    return userRepository.save(user);
  }

  async deleteUser(id: string) {
    const user = await this.getUserById(id);
    await userRepository.remove(user);

    return {
      message: "User deleted successfully"
    };
  }
}
