import jwt from 'jsonwebtoken';

export default function auth(req, res, next) {
    const token = req.cookies.token;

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

        req.userId = Number(payload.sub);

        return next();
    } catch {
        return res.status(401).json({
            message: 'Token invalido ou expirado'
        });
    }
}