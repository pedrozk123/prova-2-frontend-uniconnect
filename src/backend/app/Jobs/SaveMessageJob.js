import { createJob } from '../../utils/job.js';

import ChatService from '../Services/ChatService.js';

export default createJob({
    name: 'SaveMessageJob',

    handle: async payload => {
        const message = await ChatService.send(
            payload.userId,
            payload.content
        );

        console.log(
            `[JOB] Mensagem ${message.id} persistida no PostgreSQL`
        );
    }
});