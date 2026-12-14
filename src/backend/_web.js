import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';

import sequelize from './database/connection.js';
import './app/Models/index.js';

const app = express();
const port = Number(process.env.PORT || 3000);

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(cookieParser());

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

async function start() {
    try {
        await sequelize.authenticate();

        console.log('[DATABASE] PostgreSQL conectado');

        await sequelize.sync();

        console.log('[DATABASE] Tabelas sincronizadas');

        app.listen(port, '0.0.0.0', () => {
            console.log(`[WEB] API executando na porta ${port}`);
        });
    } catch (error) {
        console.error('[WEB] Erro na inicializacao:', error);
        process.exit(1);
    }
}

start();