import { Request, Response, NextFunction } from "express";
import { PostService } from "./post.service";

const postService = new PostService();

export class PostController {
  createPost = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const post = await postService.createPost(req.body);

      return res.status(201).json({
        success: true,
        data: post
      });
    } catch (error) {
      return next(error);
    }
  };

  getPosts = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await postService.getPosts(req.query.page, req.query.limit);

      return res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      return next(error);
    }
  };

  getPostById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const post = await postService.getPostById(req.params.id);

      return res.status(200).json({
        success: true,
        data: post
      });
    } catch (error) {
      return next(error);
    }
  };

  updatePost = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const post = await postService.updatePost(req.params.id, req.body);

      return res.status(200).json({
        success: true,
        data: post
      });
    } catch (error) {
      return next(error);
    }
  };

  deletePost = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await postService.deletePost(req.params.id);

      return res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      return next(error);
    }
  };
}
