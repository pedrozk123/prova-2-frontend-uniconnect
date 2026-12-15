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

// Autenticacao
router.post('/auth/register', AuthController.register);
router.post('/auth/login', AuthController.login);
router.post('/auth/logout', AuthController.logout);

// Usuarios
router.get('/users', auth, UserController.index);
router.get('/users/me', auth, UserController.me);
router.patch('/users/me', auth, UserController.update);

router.post(
    '/users/me/photo',
    auth,
    uploadPhoto,
    PhotoController.store
);

// Enderecos
router.get('/users/me/addresses', auth, AddressController.index);
router.post('/users/me/addresses', auth, AddressController.store);
router.patch('/users/me/addresses/:id', auth, AddressController.update);
router.delete('/users/me/addresses/:id', auth, AddressController.destroy);

// Cursos
router.get('/courses', auth, CourseController.index);
router.get('/courses/:id', auth, CourseController.show);
router.post('/courses', auth, CourseController.store);
router.patch('/courses/:id', auth, CourseController.update);
router.delete('/courses/:id', auth, CourseController.destroy);

// Matriculas
router.get('/users/me/courses', auth, EnrollmentController.index);
router.post('/users/me/courses', auth, EnrollmentController.store);
router.delete('/users/me/courses/:courseId', auth, EnrollmentController.destroy);

// Busca
router.get('/search/users', auth, SearchController.users);

export default router;