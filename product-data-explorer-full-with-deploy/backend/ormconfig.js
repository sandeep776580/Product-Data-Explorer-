module.exports = {
  type: 'postgres',
  url: process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/pde',
  migrations: [__dirname + '/dist/migrations/*{.js,.ts}'],
  cli: { migrationsDir: 'src/migrations' },
  synchronize: false,
};
