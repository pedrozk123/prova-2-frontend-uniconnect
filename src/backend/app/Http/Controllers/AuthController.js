import { z } from 'zod';
import AuthService from '../../Services/AuthService.js';

const registerSchema = z.object({
    name: z.string().trim().min(3).max(120),
    email: z.string().trim().email().max(150),
    password: z.string().min(8).refine(
        value => Buffer.byteLength(value, 'utf8') <= 72
    )
});

const loginSchema = z.object({
    email: z.string().trim().email(),
    password: z.string().min(1).refine(
        value => Buffer.byteLength(value, 'utf8') <= 72
    )
});

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/'
};

export default class AuthController {
    static async register(req, res) {
        const result = registerSchema.safeParse(req.body);

        if (!result.success) {
            return res.status(400).json({
                message: 'Dados invalidos',
                errors: result.error.flatten()
            });
        }

        try {
            const user = await AuthService.register(result.data);

            return res.status(201).json(user);
        } catch (error) {
            if (error.name === 'SequelizeUniqueConstraintError') {
                return res.status(409).json({
                    message: 'Email ja cadastrado'
                });
            }

            throw error;
        }
    }

    static async login(req, res) {
        const result = loginSchema.safeParse(req.body);

        if (!result.success) {
            return res.status(400).json({
                message: 'Dados invalidos'
            });
        }

        const { email, password } = result.data;

        const session = await AuthService.login(email, password);

        if (!session) {
            return res.status(401).json({
                message: 'Email ou senha invalidos'
            });
        }

        res.cookie('auth_token', session.token, {
            ...cookieOptions,
            maxAge: 24 * 60 * 60 * 1000
        });

        return res.status(200).json(session.user);
    }

    static logout(req, res) {
        res.clearCookie('auth_token', cookieOptions);

        return res.status(200).json({
            message: 'Logout realizado'
        });
    }
}