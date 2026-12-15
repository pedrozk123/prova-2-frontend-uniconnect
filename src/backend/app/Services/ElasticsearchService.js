import { Client } from '@elastic/elasticsearch';

const client = new Client({
    node: 'http://elasticsearch:9200'
});

export default class ElasticsearchService {
    static async indexUser(user) {
        return client.index({
            index: 'users',
            id: String(user.id),
            document: {
                id: user.id,
                name: user.name,
                photo: user.photo || null
            },
            refresh: 'wait_for'
        });
    }

    static async deleteUser(userId) {
        return client.delete({
            index: 'users',
            id: String(userId),
            refresh: 'wait_for'
        }, {
            ignore: [404]
        });
    }

    static async searchUsers(query, page = 1, limit = 10) {
        const exists = await client.indices.exists({
            index: 'users'
        });

        if (!exists) {
            return {
                rows: [],
                count: 0
            };
        }

        const result = await client.search({
            index: 'users',
            from: (page - 1) * limit,
            size: limit,
            track_total_hits: true,
            query: {
                multi_match: {
                    query,
                    fields: ['name'],
                    fuzziness: 'AUTO'
                }
            },
            sort: [
                { _score: 'desc' },
                { id: 'asc' }
            ]
        });

        const total =
            typeof result.hits.total === 'number'
                ? result.hits.total
                : result.hits.total?.value || 0;

        return {
            rows: result.hits.hits.map(
                hit => hit._source
            ),
            count: total
        };
    }
}