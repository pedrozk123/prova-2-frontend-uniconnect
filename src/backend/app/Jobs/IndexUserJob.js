import ElasticsearchService from '../Services/ElasticsearchService.js';

export default class IndexUserJob {
    static async handle(data) {
        await ElasticsearchService.indexUser(data);

        console.log(
            `[JOB] Usuario ${data.id} indexado no Elasticsearch`
        );
    }
}