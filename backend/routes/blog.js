import express from 'express';
import { authenticate, authorize } from '../middlewares/auth.js';
import { audit } from '../middlewares/audit.js';
import { createPost, getPosts, getPost, updatePost, deletePost } from '../controllers/blogController.js';

const router = express.Router();

// Public: Get all published posts (optionally filter by locale)
router.get('/', getPosts);

// Public: Get single post by ID
router.get('/:id', getPost);

// Authenticated: Create post (admin/moderator)
router.post('/', authenticate, authorize('admin', 'moderator'), audit('create-blog'), createPost);

// Authenticated: Update post (admin/moderator)
router.put('/:id', authenticate, authorize('admin', 'moderator'), audit('update-blog'), updatePost);

// Authenticated: Delete post (admin)
router.delete('/:id', authenticate, authorize('admin'), audit('delete-blog'), deletePost);

export default router;
