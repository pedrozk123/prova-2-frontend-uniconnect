import client from 'prom-client';
import { createServer } from 'node:http';

const register = new client.Registry();

client.collectDefaultMetrics({
    register,
    prefix: 'uniconnect_'
});

const httpRequests = new client.Counter({
    name: 'uniconnect_http_requests_total',
    help: 'Total de requisicoes HTTP',
    labelNames: ['method', 'route', 'status_code'],
    registers: [register]
});

const httpDuration = new client.Histogram({
    name: 'uniconnect_http_request_duration_seconds',
    help: 'Duracao das requisicoes HTTP',
    labelNames: ['method', 'route', 'status_code'],
    buckets: [0.01, 0.05, 0.1, 0.25, 0.5, 1, 2, 5],
    registers: [register]
});

const cacheRequests = new client.Counter({
    name: 'uniconnect_cache_requests_total',
    help: 'Consultas ao cache',
    labelNames: ['entity', 'result'],
    registers: [register]
});
const jobsPublished = new client.Counter({
    name: 'uniconnect_jobs_published_total',
    help: 'Jobs confirmados pelo RabbitMQ',
    labelNames: ['queue', 'job'],
    registers: [register]
});
const jobsProcessed = new client.Counter({
    name: 'uniconnect_jobs_processed_total',
    help: 'Tentativas de processamento de Jobs',
    labelNames: ['queue', 'result'],
    registers: [register]
});
const jobDuration = new client.Histogram({
    name: 'uniconnect_job_duration_seconds',
    help: 'Duracao do processamento de Jobs',
    labelNames: ['queue', 'result'],
    registers: [register],
    buckets: [0.01, 0.05, 0.1, 0.5, 1, 2, 5, 10]
});
for (const entity of ['users', 'courses', 'search_users']) {
    for (const result of ['HIT', 'MISS']) cacheRequests.inc({ entity, result }, 0);
}
for (const queue of ['save-message', 'sync-elastic']) {
    for (const result of ['success', 'failure']) {
        jobsProcessed.inc({ queue, result }, 0);
        jobDuration.zero({ queue, result });
    }
}
let metricsServer;

export default class MetricsService {
    static cache(entity, result) {
        cacheRequests.inc({ entity, result });
    }

    static published(queue, job) {
        jobsPublished.inc({ queue, job });
    }

    static startJob(queue) {
        const end = jobDuration.startTimer();
        return result => {
            jobsProcessed.inc({ queue, result });
            end({ queue, result });
        };
    }

    static async listen() {
        if (metricsServer) return;
        metricsServer = createServer(async (req, res) => {
            if (req.method !== 'GET' || req.url !== '/metrics') {
                res.writeHead(404).end();
                return;
            }
            try {
                await MetricsService.metrics(req, res);
            } catch {
                res.writeHead(500).end();
            }
        });
        await new Promise((resolve, reject) => {
            metricsServer.once('error', reject);
            metricsServer.listen(9464, '0.0.0.0', resolve);
        });
    }

    static middleware(req, res, next) {
        const end = httpDuration.startTimer();

        res.on('finish', () => {
            const labels = {
                method: req.method,
                route: req.route
                    ? `${req.baseUrl}${req.route.path}`
                    : 'unmatched',
                status_code: String(res.statusCode)
            };

            httpRequests.inc(labels);
            end(labels);
        });

        next();
    }

    static async metrics(req, res) {
        res.setHeader('Content-Type', register.contentType);
        res.end(await register.metrics());
    }
}
