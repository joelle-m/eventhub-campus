import swaggerJSDoc from 'swagger-jsdoc';

export const swaggerSpec = swaggerJSDoc({
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'EventHub Campus API',
            version: '1.0.0',
            description:
                'REST API for EventHub Campus (events, registrations, venues, feed, users).',
        },
        servers: [
            {
                url: 'http://localhost:3000/api',
                description: 'Local development server',
            },
        ],

        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                    description: 'JWT token. Example: Authorization: Bearer <token>',
                },
            },

            schemas: {
                ErrorResponse: {
                    type: 'object',
                    properties: {
                        message: { type: 'string', example: 'Something went wrong' },
                    },
                },

                AuthResponse: {
                    type: 'object',
                    properties: {
                        accessToken: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIs...' },
                    },
                },
            },

            responses: {
                UnauthorizedError: {
                    description: 'Unauthorized (missing/invalid token)',
                    content: {
                        'application/json': {
                            schema: { $ref: '#/components/schemas/ErrorResponse' },
                        },
                    },
                },
                ForbiddenError: {
                    description: 'Forbidden (insufficient rights)',
                    content: {
                        'application/json': {
                            schema: { $ref: '#/components/schemas/ErrorResponse' },
                        },
                    },
                },
                NotFoundError: {
                    description: 'Not Found',
                    content: {
                        'application/json': {
                            schema: { $ref: '#/components/schemas/ErrorResponse' },
                        },
                    },
                },
                ServerError: {
                    description: 'Internal Server Error',
                    content: {
                        'application/json': {
                            schema: { $ref: '#/components/schemas/ErrorResponse' },
                        },
                    },
                },
            },
        },
    },

    apis: ['./src/routes/*.ts'],
});
