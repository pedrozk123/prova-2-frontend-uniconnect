import jwt from 'jsonwebtoken';
import { User } from '../../Models/index.js';

export default async function auth(req, res, next) {
    const token = req.cookies?.auth_token;

    function unauthorized(message, code) {
        res.clearCookie('auth_token', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            path: '/'
        });

        return res.status(401).json({
            message,
            code
        });
    }

    if (!token) {
        return unauthorized(
            'Token ausente',
            'TOKEN_MISSING'
        );
    }

    const payload = (() => {
        try {
            return jwt.verify(
                token,
                process.env.JWT_SECRET,
                { algorithms: ['HS256'] }
            );
        } catch (error) {
            return error;
        }
    })();

    if (payload instanceof Error) {
        if (payload.name === 'TokenExpiredError') {
            return unauthorized(
                'Token expirado',
                'TOKEN_EXPIRED'
            );
        }

        return unauthorized(
            'Token invalido',
            'TOKEN_INVALID'
        );
    }

    const userId = Number(payload.sub);

    if (!Number.isInteger(userId) || userId <= 0) {
        return unauthorized(
            'Token invalido',
            'TOKEN_INVALID'
        );
    }

    const user = await User.findByPk(userId, {
        attributes: ['id']
    });

    if (!user) {
        return unauthorized(
            'Usuario nao encontrado',
            'USER_NOT_FOUND'
        );
    }

    req.userId = userId;

    return next();
}