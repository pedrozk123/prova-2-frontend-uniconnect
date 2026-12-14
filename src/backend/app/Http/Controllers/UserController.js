import { z } from 'zod';
import { User } from '../../Models/index.js';

const updateSchema = z.object({
    name: z.string().trim().min(3).max(120)
});

export default class UserController {
    static async me(req, res) {
        const user = await User.findByPk(req.userId);

        if (!user) {
            return res.status(404).json({
                message: 'Usuario nao encontrado'
            });
        }

        return res.json(user);
    }

    static async update(req, res) {
        const result = updateSchema.safeParse(req.body);

        if (!result.success) {
            return res.status(400).json({
                message: 'Dados invalidos'
            });
        }

        const user = await User.findByPk(req.userId);

        if (!user) {
            return res.status(404).json({
                message: 'Usuario nao encontrado'
            });
        }

        await user.update(result.data);

        return res.json(user);
    }
}