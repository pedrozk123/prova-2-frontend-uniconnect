import jwt from 'jsonwebtoken';

export default function auth(req, res, next) {
    const token = req.cookies.auth_token;

    if (!token) {
        return res.status(401).json({
            message: 'Autenticacao necessaria'
        });
    }

    try {
        const payload = jwt.verify(
            token,
            process.env.JWT_SECRET,
            { algorithms: ['HS256'] }
        );

        const userId = Number(payload.sub);

        if (!Number.isInteger(userId) || userId <= 0) {
            throw new Error('Usuario invalido');
        }

        req.userId = userId;

        return next();
    } catch {
        return res.status(401).json({
            message: 'Token invalido ou expirado'
        });
    }
}