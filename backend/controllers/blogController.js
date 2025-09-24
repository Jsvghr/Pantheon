import BlogPost from '../models/BlogPost.js';
import { audit } from '../middlewares/audit.js';

export const createPost = async (req, res, next) => {
  try {
    const { title, content, status, locale } = req.body;
    const post = await BlogPost.create({
      title,
      content,
      status: status || 'draft',
      author: req.user._id,
      locale: locale || 'en',
      publishedAt: status === 'published' ? new Date() : undefined
    });
    req.auditAction = 'create-blog';
    req.auditDetails = { postId: post._id, title };
    res.status(201).json(post);
    next && next();
  } catch (err) {
    res.status(400).json({ message: 'Failed to create post', error: err.message });
  }
};

export const getPosts = async (req, res) => {
  try {
    const { status, locale } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (locale) filter.locale = locale;
    const posts = await BlogPost.find(filter).populate('author', 'username email').sort({ publishedAt: -1, createdAt: -1 });
    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch posts' });
  }
};

export const getPost = async (req, res) => {
  try {
    const post = await BlogPost.findById(req.params.id).populate('author', 'username email');
    if (!post) return res.status(404).json({ message: 'Post not found' });
    res.json(post);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch post' });
  }
};

export const updatePost = async (req, res, next) => {
  try {
    const { title, content, status, locale } = req.body;
    const post = await BlogPost.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    post.title = title ?? post.title;
    post.content = content ?? post.content;
    post.status = status ?? post.status;
    post.locale = locale ?? post.locale;
    if (status === 'published' && !post.publishedAt) post.publishedAt = new Date();
    post.updatedAt = new Date();
    await post.save();
    req.auditAction = 'update-blog';
    req.auditDetails = { postId: post._id, title: post.title };
    res.json(post);
    next && next();
  } catch (err) {
    res.status(400).json({ message: 'Failed to update post', error: err.message });
  }
};

export const deletePost = async (req, res, next) => {
  try {
    const post = await BlogPost.findByIdAndDelete(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    req.auditAction = 'delete-blog';
    req.auditDetails = { postId: post._id, title: post.title };
    res.json({ message: 'Post deleted' });
    next && next();
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete post' });
  }
};
