import { Course } from '../Models/index.js';

export default class SeedDatabaseCommand {
    static signature = 'database:seed';

    static description = 'Popular banco com dados de demonstracao';

    static async handle() {
        const courses = [
            {
                name: 'React e TypeScript',
                description: 'Desenvolvimento de interfaces modernas'
            },
            {
                name: 'Banco de Dados',
                description: 'Modelagem e consultas SQL'
            },
            {
                name: 'DevOps e Docker',
                description: 'Containerizacao e infraestrutura'
            },
            {
                name: 'Desenvolvimento Backend',
                description: 'Criacao de APIs REST com Node.js'
            },
            {
                name: 'Big Data',
                description: 'Processamento de grandes volumes de dados'
            }
        ];

        let created = 0;

        for (const course of courses) {
            const [, wasCreated] = await Course.findOrCreate({
                where: {
                    name: course.name
                },
                defaults: course
            });

            if (wasCreated) {
                created++;
            }
        }

        console.log(
            `[COMMAND] ${created} novos cursos cadastrados`
        );
    }
}