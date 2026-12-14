import { z } from 'zod';
import { Course } from '../Models/index.js';

export default class ListCoursesTool {
    static name = 'list_courses';

    static description = 'Listar cursos cadastrados';

    static inputSchema = {
        limit: z.number().int().min(1).max(100).default(10)
    };

    static async handle({ limit }) {
        return Course.findAll({
            attributes: ['id', 'name', 'description'],
            limit,
            order: [['id', 'ASC']]
        });
    }
}