import { Router } from "express";
import { validateRequest } from "../../common/middlewares/validateRequest";
import { UserController } from "./user.controller";
import { CreateUserDto, UpdateUserDto } from "./user.dto";

const router = Router();
const userController = new UserController();

router.post("/", validateRequest(CreateUserDto), userController.createUser);
router.get("/", userController.getUsers);
router.get("/:id", userController.getUserById);
router.patch("/:id", validateRequest(UpdateUserDto), userController.updateUser);
router.delete("/:id", userController.deleteUser);

export default router;
