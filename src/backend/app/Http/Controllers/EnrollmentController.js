import { z } from 'zod';

import {
    User,
    Course,
    Enrollment
} from '../../Models/index.js';

const enrollmentSchema = z.object({
    courseId: z.number().int().positive()
});

export default class EnrollmentController {
    static async index(req, res) {
        const user = await User.findByPk(req.userId, {
            include: [{
                model: Course,
                as: 'courses',
                through: { attributes: [] }
            }]
        });

        if (!user) {
            return res.status(404).json({
                message: 'Usuario nao encontrado'
            });
        }

        return res.json(user.courses);
    }

    static async store(req, res) {
        const result = enrollmentSchema.safeParse(req.body);

        if (!result.success) {
            return res.status(400).json({
                message: 'Curso invalido'
            });
        }

        const { courseId } = result.data;

        const course = await Course.findByPk(courseId);

        if (!course) {
            return res.status(404).json({
                message: 'Curso nao encontrado'
            });
        }

        const [enrollment, isCreated] =
            await Enrollment.findOrCreate({
                where: {
                    userId: req.userId,
                    courseId
                }
            });

        if (!isCreated) {
            return res.status(409).json({
                message: 'Matricula ja existente'
            });
        }

        return res.status(201).json(enrollment);
    }

    static async destroy(req, res) {
        const count = await Enrollment.destroy({
            where: {
                userId: req.userId,
                courseId: req.params.courseId
            }
        });

        if (!count) {
            return res.status(404).json({
                message: 'Matricula nao encontrada'
            });
        }

        return res.status(204).send();
    }
}