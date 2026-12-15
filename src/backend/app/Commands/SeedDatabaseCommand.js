import bcrypt from 'bcryptjs';
import { randomUUID } from 'node:crypto';

import {
    User,
    Address,
    Course,
    Enrollment,
    Message
} from '../Models/index.js';

import sequelize from '../../database/connection.js';

import RabbitMQService from '../Services/RabbitMQService.js';
import ListCacheService from '../Services/ListCacheService.js';

export default class SeedDatabaseCommand {
    static signature = 'seed';

    static description =
        'Popular banco com dados de demonstracao';

    static async handle() {
        const passwordHash = await bcrypt.hash(
            'Teste@123456',
            12
        );

        const names = [
            'Pedro Alves',
            'Maria Teste',
            'Joao Silva',
            'Ana Souza',
            'Lucas Santos',
            'Julia Oliveira',
            'Gabriel Costa',
            'Beatriz Lima',
            'Rafael Almeida',
            'Camila Rocha',
            'Bruno Ferreira',
            'Larissa Gomes'
        ];

        const coursesData = [
            {
                name: 'React e TypeScript',
                description:
                    'Desenvolvimento de interfaces modernas'
            },
            {
                name: 'Banco de Dados',
                description:
                    'Modelagem e consultas SQL'
            },
            {
                name: 'DevOps e Docker',
                description:
                    'Containerizacao e infraestrutura'
            },
            {
                name: 'Desenvolvimento Backend',
                description:
                    'Criacao de APIs REST com Node.js'
            },
            {
                name: 'Big Data',
                description:
                    'Processamento de grandes volumes de dados'
            }
        ];

        const users = [];
        const courses = [];

        await sequelize.transaction(async transaction => {
            for (const data of coursesData) {
                const [course] = await Course.findOrCreate({
                    where: {
                        name: data.name
                    },
                    defaults: data,
                    transaction
                });

                courses.push(course);
            }

            for (let i = 0; i < names.length; i++) {
                const email = i === 0
                    ? 'pedro@uniconnect.test'
                    : i === 1
                        ? 'maria@uniconnect.test'
                        : `aluno${i + 1}@uniconnect.test`;

                const [user] = await User.findOrCreate({
                    where: { email },

                    defaults: {
                        name: names[i],
                        email,
                        passwordHash
                    },

                    transaction
                });

                users.push(user);

                await Address.findOrCreate({
                    where: {
                        userId: user.id,
                        street: 'Rua Demonstracao',
                        number: String(100 + i)
                    },

                    defaults: {
                        city: 'Atibaia',
                        state: 'SP',
                        zipCode: '12940-000'
                    },

                    transaction
                });

                const firstCourse =
                    courses[i % courses.length];

                const secondCourse =
                    courses[(i + 1) % courses.length];

                for (const course of [
                    firstCourse,
                    secondCourse
                ]) {
                    await Enrollment.findOrCreate({
                        where: {
                            userId: user.id,
                            courseId: course.id
                        },
                        transaction
                    });
                }

                await Message.findOrCreate({
                    where: {
                        userId: user.id,
                        courseId: firstCourse.id,
                        content:
                            'Ola! Esta e uma mensagem de demonstracao.'
                    },

                    defaults: {
                        messageKey: randomUUID()
                    },

                    transaction
                });
            }
        });

        await ListCacheService.invalidate('users');
        await ListCacheService.invalidate('courses');

        for (const user of users) {
            await RabbitMQService.publish(
                'SyncElasticJob',
                {
                    id: user.id,
                    name: user.name,
                    photo: user.photo
                }
            );
        }

        console.log('[SEED] Dados de demonstracao preparados');

        console.log(`[SEED] ${users.length} usuarios`);
        console.log(`[SEED] ${courses.length} cursos`);
        console.log('[SEED] Enderecos preparados');
        console.log('[SEED] Matriculas preparadas');
        console.log('[SEED] Mensagens preparadas');
        console.log('[SEED] Jobs de indexacao publicados');

        console.log(
            '[SEED] Login: pedro@uniconnect.test'
        );

        console.log(
            '[SEED] Senha de demonstracao: Teste@123456'
        );
    }
}