import { AppDataSource } from "../../database/data-source";
import { Post } from "./post.entity";

export const postRepository = AppDataSource.getRepository(Post);
