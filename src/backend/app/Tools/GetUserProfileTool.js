import { z } from 'zod';

import { createTool } from '../../utils/tool.js';
import { User } from '../Models/index.js';

export default createTool({
    name: 'get_user_profile',

    description:
        'Consulta o perfil publico de um usuario pelo ID. ' +
        'Caso nao conheca o identificador, utilize primeiro ' +
        'a ferramenta search_users. Nao retorna senhas, ' +
        'enderecos ou emails privados.',

    inputSchema: {
        userId: z.number()
            .int()
            .positive()
            .describe('Identificador numerico do usuario')
    },

    handle: async ({ userId }) => {
        const user = await User.findByPk(userId, {
            attributes: [
                'id',
                'name',
                'photo'
            ]
        });

        if (!user) {
            throw new Error('Usuario nao encontrado');
        }

        return user;
    }
});