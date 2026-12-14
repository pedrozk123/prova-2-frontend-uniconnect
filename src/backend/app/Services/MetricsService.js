import client from 'prom-client';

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

export default class MetricsService {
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
