import { Router } from 'express';

import AuthController from '../app/Http/Controllers/AuthController.js';
import UserController from '../app/Http/Controllers/UserController.js';
import AddressController from '../app/Http/Controllers/AddressController.js';
import CourseController from '../app/Http/Controllers/CourseController.js';
import EnrollmentController from '../app/Http/Controllers/EnrollmentController.js';
import SearchController from '../app/Http/Controllers/SearchController.js';
import PhotoController from '../app/Http/Controllers/PhotoController.js';

import auth from '../app/Http/Middleware/auth.js';
import uploadPhoto from '../app/Http/Middleware/uploadPhoto.js';

const router = Router();

// Rotas publicas
router.post('/users', AuthController.register);
router.post('/login', AuthController.login);

// Todas as rotas abaixo exigem autenticacao
router.use(auth);

// Autenticacao
router.post('/logout', AuthController.logout);

// Usuarios
router.get('/users', UserController.index);

// Perfil contextual
router.get('/me', UserController.me);
router.put('/me', UserController.update);
router.delete('/me', UserController.destroy);

// Upload de foto
router.post(
    '/me/photo',
    uploadPhoto,
    PhotoController.store
);

// Download protegido de fotos
router.get(
    '/uploads/:filename',
    PhotoController.show
);

// Enderecos
router.get('/me/addresses', AddressController.index);
router.post('/me/addresses', AddressController.store);
router.put('/me/addresses/:id', AddressController.update);
router.delete('/me/addresses/:id', AddressController.destroy);

// Cursos
router.get('/courses', CourseController.index);
router.get('/courses/:id', CourseController.show);
router.post('/courses', CourseController.store);
router.put('/courses/:id', CourseController.update);
router.delete('/courses/:id', CourseController.destroy);

// Matriculas
router.get('/me/courses', EnrollmentController.index);
router.post('/me/courses', EnrollmentController.store);
router.delete('/me/courses/:courseId', EnrollmentController.destroy);

// Busca
router.get('/search/users', SearchController.users);

export default router;