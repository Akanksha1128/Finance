import swaggerJsdoc from 'swagger-jsdoc'

const spec = swaggerJsdoc({
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Ledgr — Financial Tracking API',
      version: '2.0.0',
      description:
        'RESTful service for managing ledger entries, user accounts, access policies, and financial analytics.',
    },
    servers: [
      {
        url: 'https://finance-backend-production-1521.up.railway.app',
        description: 'Production',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ['./src/domains/**/*.routes.js'],
})

export default spec
