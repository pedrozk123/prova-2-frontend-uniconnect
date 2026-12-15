import { z } from 'zod';
import { User } from '../../Models/index.js';

import RabbitMQService from '../../Services/RabbitMQService.js';
import ListCacheService from '../../Services/ListCacheService.js';

import {
    getPagination,
    paginatedResponse
} from '../../../utils/pagination.js';

const updateSchema = z.object({
    name: z.string().trim().min(3).max(120)
});

export default class UserController {
    static async index(req, res) {
        const { page, limit, offset } =
            getPagination(req.query);

        const result = await ListCacheService.remember(
            'users',
            page,
            limit,
            async () => {
                const users = await User.findAndCountAll({
                    attributes: ['id', 'name', 'photo'],
                    limit,
                    offset,
                    order: [['id', 'ASC']]
                });

                return paginatedResponse(
                    users,
                    page,
                    limit
                );
            }
        );

        res.set('X-Cache', result.cache);

        return res.json(result.data);
    }

    static async me(req, res) {
        const user = await User.findByPk(req.userId);

        if (!user) {
            return res.status(404).json({
                message: 'Usuario nao encontrado'
            });
        }

        return res.json(user);
    }

    static async update(req, res) {
        const result = updateSchema.safeParse(req.body);

        if (!result.success) {
            return res.status(400).json({
                message: 'Dados invalidos'
            });
        }

        const user = await User.findByPk(req.userId);

        if (!user) {
            return res.status(404).json({
                message: 'Usuario nao encontrado'
            });
        }

        await user.update(result.data);

        await ListCacheService.invalidate('users')
            .catch(error => {
                console.error(
                    '[CACHE] Falha na invalidacao:',
                    error.message
                );
            });

        try {
            await RabbitMQService.publish(
                'SyncElasticJob',
                {
                    id: user.id,
                    name: user.name,
                    photo: user.photo
                }
            );
        } catch (error) {
            console.error(
                '[USER] Falha ao publicar Job:',
                error.message
            );
        }

        return res.json(user);
    }

    static async destroy(req, res) {
        const user = await User.findByPk(req.userId);

        if (!user) {
            return res.status(404).json({
                message: 'Usuario nao encontrado'
            });
        }

        const userId = user.id;

        await user.destroy();

        await ListCacheService.invalidate('users')
            .catch(error => {
                console.error(
                    '[CACHE] Falha na invalidacao:',
                    error.message
                );
            });

        try {
            await RabbitMQService.publish(
                'SyncElasticJob',
                {
                    id: userId
                }
            );
        } catch (error) {
            console.error(
                '[USER] Falha ao publicar Job:',
                error.message
            );
        }

        res.clearCookie('auth_token', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            path: '/'
        });

        return res.status(204).send();
    }
}