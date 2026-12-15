import { z } from 'zod';

import { createJob } from '../../utils/job.js';
import ChatService from '../Services/ChatService.js';

const messageSchema = z.object({
    messageKey: z.string().uuid(),
    userId: z.number().int().positive(),
    courseId: z.number().int().positive(),
    content: z.string().trim().min(1).max(2000),
    createdAt: z.string().datetime()
});

export default createJob({
    name: 'SaveMessageJob',

    handle: async payload => {
        const data = messageSchema.parse(payload);

        const message = await ChatService.send(data);

        console.log(
            `[JOB] Mensagem ${message.id} persistida`
        );

        console.log(
            `[JOB] Curso: ${data.courseId}`
        );
    }
});