import { z } from 'zod';
import { Course } from '../../Models/index.js';

import ListCacheService from '../../Services/ListCacheService.js';

import {
    getPagination,
    paginatedResponse
} from '../../../utils/pagination.js';

const courseSchema = z.object({
    name: z.string().trim().min(3).max(120),
    description: z.string().trim().min(5).max(2000)
});

async function invalidateCourses() {
    await ListCacheService.invalidate('courses')
        .catch(error => {
            console.error(
                '[CACHE] Falha na invalidacao:',
                error.message
            );
        });
}

export default class CourseController {
    static async index(req, res) {
        const { page, limit, offset } =
            getPagination(req.query);

        const result = await ListCacheService.remember(
            'courses',
            page,
            limit,
            async () => {
                const courses = await Course.findAndCountAll({
                    limit,
                    offset,
                    order: [['id', 'ASC']]
                });

                return paginatedResponse(
                    courses,
                    page,
                    limit
                );
            }
        );

        res.set('X-Cache', result.cache);

        return res.json(result.data);
    }

    static async show(req, res) {
        const course = await Course.findByPk(req.params.id);

        if (!course) {
            return res.status(404).json({
                message: 'Curso nao encontrado'
            });
        }

        return res.json(course);
    }

    static async store(req, res) {
        const result = courseSchema.safeParse(req.body);

        if (!result.success) {
            return res.status(400).json({
                message: 'Dados invalidos'
            });
        }

        const course = await Course.create(result.data);

        await invalidateCourses();

        return res.status(201).json(course);
    }

    static async update(req, res) {
        const result = courseSchema.partial().safeParse(
            req.body
        );

        if (!result.success) {
            return res.status(400).json({
                message: 'Dados invalidos'
            });
        }

        const course = await Course.findByPk(req.params.id);

        if (!course) {
            return res.status(404).json({
                message: 'Curso nao encontrado'
            });
        }

        await course.update(result.data);

        await invalidateCourses();

        return res.json(course);
    }

    static async destroy(req, res) {
        const course = await Course.findByPk(req.params.id);

        if (!course) {
            return res.status(404).json({
                message: 'Curso nao encontrado'
            });
        }

        await course.destroy();

        await invalidateCourses();

        return res.status(204).send();
    }
}