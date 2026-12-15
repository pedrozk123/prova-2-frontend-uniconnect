import { z } from 'zod';

import { createTool } from '../../utils/tool.js';
import { Course } from '../Models/index.js';

export default createTool({
    name: 'list_courses',

    description:
        'Lista os cursos cadastrados no UniConnect. ' +
        'Utilize para consultar as disciplinas disponiveis, ' +
        'seus identificadores e suas descricoes.',

    inputSchema: {
        limit: z.number()
            .int()
            .min(1)
            .max(100)
            .default(10)
            .describe('Quantidade maxima de cursos retornados')
    },

    handle: async ({ limit }) => {
        return Course.findAll({
            attributes: [
                'id',
                'name',
                'description'
            ],
            limit,
            order: [['id', 'ASC']]
        });
    }
});