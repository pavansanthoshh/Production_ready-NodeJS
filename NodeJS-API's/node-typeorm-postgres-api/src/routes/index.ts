import { Router } from "express";
import userRoutes from "../modules/user/user.routes";
import postRoutes from "../modules/post/post.routes";

const router = Router();

router.use("/users", userRoutes);
router.use("/posts", postRoutes);

export default router;
