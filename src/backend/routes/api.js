import { Router } from 'express';

import AuthController from '../app/Http/Controllers/AuthController.js';
import UserController from '../app/Http/Controllers/UserController.js';
import auth from '../app/Http/Middleware/auth.js';

const router = Router();

router.post('/auth/register', AuthController.register);
router.post('/auth/login', AuthController.login);
router.post('/auth/logout', AuthController.logout);

router.get('/users/me', auth, UserController.me);
router.patch('/users/me', auth, UserController.update);

export default router;