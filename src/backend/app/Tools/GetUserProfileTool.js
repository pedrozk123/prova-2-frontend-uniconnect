import { z } from 'zod';
import { User } from '../Models/index.js';

export default class GetUserProfileTool {
    static name = 'get_user_profile';

    static description = 'Consultar perfil publico de um usuario';

    static inputSchema = {
        userId: z.number().int().positive()
    };

    static async handle({ userId }) {
        const user = await User.findByPk(userId, {
            attributes: ['id', 'name', 'photo']
        });

        if (!user) {
            throw new Error('Usuario nao encontrado');
        }

        return user;
    }
}