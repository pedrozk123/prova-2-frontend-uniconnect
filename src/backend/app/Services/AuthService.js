import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

import { User } from '../Models/index.js';
import RabbitMQService from './RabbitMQService.js';
import ListCacheService from './ListCacheService.js';

export default class AuthService {
    static async register({ name, email, password }) {
        const passwordHash = await bcrypt.hash(password, 12);

        const user = await User.create({
            name,
            email: email.toLowerCase(),
            passwordHash
        });

        await ListCacheService.invalidate('users')
            .catch(error => {
                console.error(
                    '[CACHE] Falha na invalidacao:',
                    error.message
                );
            });

        const publicUser = {
            id: user.id,
            name: user.name,
            email: user.email
        };

        const jobData = {
            id: user.id,
            name: user.name,
            photo: user.photo
        };

        try {
            await RabbitMQService.publish(
                'WelcomeUserJob',
                jobData
            );

            await RabbitMQService.publish(
                'SyncElasticJob',
                jobData
            );
        } catch (error) {
            console.error(
                '[AUTH] Falha ao publicar Jobs:',
                error.message
            );
        }

        return publicUser;
    }

    static async login(email, password) {
        const user = await User.scope('withPassword').findOne({
            where: {
                email: email.toLowerCase()
            }
        });

        if (!user) {
            return null;
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            user.passwordHash
        );

        if (!isPasswordValid) {
            return null;
        }

        const token = jwt.sign(
            { sub: String(user.id) },
            process.env.JWT_SECRET,
            {
                algorithm: 'HS256',
                expiresIn: '24h'
            }
        );

        return {
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email
            }
        };
    }
}