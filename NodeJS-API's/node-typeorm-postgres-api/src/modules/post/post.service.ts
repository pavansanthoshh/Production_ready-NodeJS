import { AppError } from "../../common/errors/AppError";
import { normalizePagination } from "../../common/utils/pagination";
import { userRepository } from "../user/user.repository";
import { CreatePostDto, UpdatePostDto } from "./post.dto";
import { postRepository } from "./post.repository";

export class PostService {
  async createPost(payload: CreatePostDto) {
    const author = await userRepository.findOne({
      where: { id: payload.authorId }
    });

    if (!author) {
      throw new AppError("Author not found", 404);
    }

    const post = postRepository.create(payload);
    return postRepository.save(post);
  }

  async getPosts(page?: unknown, limit?: unknown) {
    const pagination = normalizePagination(page, limit);

    /**
     * QueryBuilder is used here to fetch posts with authors in a single SQL query.
     * This avoids N + 1 query patterns when rendering a list of posts.
     */
    const [items, total] = await postRepository
      .createQueryBuilder("post")
      .leftJoinAndSelect("post.author", "author")
      .orderBy("post.createdAt", "DESC")
      .skip(pagination.skip)
      .take(pagination.limit)
      .getManyAndCount();

    return {
      items,
      page: pagination.page,
      limit: pagination.limit,
      total
    };
  }

  async getPostById(id: string) {
    const post = await postRepository
      .createQueryBuilder("post")
      .leftJoinAndSelect("post.author", "author")
      .where("post.id = :id", { id })
      .getOne();

    if (!post) {
      throw new AppError("Post not found", 404);
    }

    return post;
  }

  async updatePost(id: string, payload: UpdatePostDto) {
    const post = await this.getPostById(id);
    Object.assign(post, payload);

    return postRepository.save(post);
  }

  async deletePost(id: string) {
    const post = await this.getPostById(id);
    await postRepository.remove(post);

    return {
      message: "Post deleted successfully"
    };
  }
}
