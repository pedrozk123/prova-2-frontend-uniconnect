import { z } from 'zod';
import ElasticsearchService from '../Services/ElasticsearchService.js';

export default class SearchUsersTool {
    static name = 'search_users';

    static description = 'Buscar usuarios pelo nome';

    static inputSchema = {
        query: z.string().trim().min(2).max(120)
    };

    static async handle({ query }) {
        const result =
            await ElasticsearchService.searchUsers(
                query,
                1,
                50
            );

        return result.rows;
    }
}