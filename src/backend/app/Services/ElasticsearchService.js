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

    static async searchUsers(query) {
        const exists = await client.indices.exists({
            index: 'users'
        });

        if (!exists) {
            return [];
        }

        const result = await client.search({
            index: 'users',
            size: 50,
            query: {
                match: {
                    name: {
                        query,
                        fuzziness: 'AUTO'
                    }
                }
            }
        });

        return result.hits.hits.map(
            hit => hit._source
        );
    }
}