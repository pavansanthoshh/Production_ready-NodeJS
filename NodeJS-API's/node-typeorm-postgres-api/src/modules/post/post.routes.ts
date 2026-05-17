import { Router } from "express";
import { validateRequest } from "../../common/middlewares/validateRequest";
import { PostController } from "./post.controller";
import { CreatePostDto, UpdatePostDto } from "./post.dto";

const router = Router();
const postController = new PostController();

router.post("/", validateRequest(CreatePostDto), postController.createPost);
router.get("/", postController.getPosts);
router.get("/:id", postController.getPostById);
router.patch("/:id", validateRequest(UpdatePostDto), postController.updatePost);
router.delete("/:id", postController.deletePost);

export default router;
