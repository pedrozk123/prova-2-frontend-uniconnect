import express from 'express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';

import sequelize from './database/connection.js';
import './app/Models/index.js';

import apiRoutes from './routes/api.js';
import MetricsService from './app/Services/MetricsService.js';

import { up as migrateMessages } from './database/migrations/002-add-message-course.js';

const app = express();

const port = Number(process.env.PORT || 3000);

app.use(helmet());
app.use(express.json());
app.use(cookieParser());

app.get('/metrics', MetricsService.metrics);

app.use(MetricsService.middleware);

app.use(
    '/api/uploads',
    express.static('/app/uploads', {
        index: false,
        dotfiles: 'deny',
        maxAge: '1d',
        immutable: true
    })
);

app.get('/api/health', async (req, res) => {
    try {
        await sequelize.authenticate();

        return res.status(200).json({
            status: 'ok',
            application: 'UniConnect',
            database: 'connected'
        });
    } catch {
        return res.status(503).json({
            status: 'error',
            database: 'disconnected'
        });
    }
});

app.use('/api', apiRoutes);

app.use((error, req, res, next) => {
    console.error('[API]', error.name);

    return res.status(500).json({
        message: 'Erro interno do servidor'
    });
});

async function start() {
    try {
        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET nao configurado');
        }

        await sequelize.authenticate();

        console.log('[DATABASE] PostgreSQL conectado');

        await sequelize.sync();

        console.log('[DATABASE] Tabelas sincronizadas');

        await migrateMessages(sequelize);

        console.log('[DATABASE] Migration executada');

        app.listen(port, '0.0.0.0', () => {
            console.log(
                `[WEB] API executando na porta ${port}`
            );
        });
    } catch (error) {
        console.error('[WEB] Erro na inicializacao:', error);

        process.exit(1);
    }
}

start();