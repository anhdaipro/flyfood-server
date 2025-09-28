import { TypeOrmModuleOptions } from '@nestjs/typeorm';

export const databaseConfig = {
  mongodb: {
    uri: process.env.MONGODB_URI || 'mongodb+srv://phamdai:anhdai123@cluster0.3eo0c6r.mongodb.net/flyfood?retryWrites=true&w=majority',
  },
  postgres: {
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || 'anhdai123',
    database: process.env.DB_NAME || 'flyfood',
    entities: [__dirname + '/../database/entities/*.entity{.ts,.js}'],
    synchronize: false,
    logging: process.env.NODE_ENV === 'development',
    timezone: '+07:00',
    charset: 'utf8mb4',
    migrationsRun: true,
    extra: {
      connectionLimit: 10,
    },
  } as TypeOrmModuleOptions,

};