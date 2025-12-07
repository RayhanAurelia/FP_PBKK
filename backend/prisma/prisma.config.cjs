// Prisma config (CommonJS) so Prisma CLI can load it without TypeScript parsing
// It reads DATABASE_URL from environment (via .env)

module.exports = {
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
};
