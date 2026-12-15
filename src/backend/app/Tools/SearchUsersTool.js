import { z } from 'zod';

import { createTool } from '../../utils/tool.js';
import ElasticsearchService from '../Services/ElasticsearchService.js';

export default createTool({
    name: 'search_users',

    description:
        'Busca usuarios da comunidade academica pelo nome. ' +
        'Utilize quando precisar encontrar pessoas ou descobrir ' +
        'seus identificadores. Aceita pequenos erros de digitacao.',

    inputSchema: {
        query: z.string()
            .trim()
            .min(2)
            .max(120)
            .describe('Nome ou parte do nome do usuario')
    },

    handle: async ({ query }) => {
        const result =
            await ElasticsearchService.searchUsers(
                query,
                1,
                50
            );

        return result.rows;
    }
});