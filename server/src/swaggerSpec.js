/** OpenAPI 3.0 specification for Swagger UI */
module.exports = {
  openapi: '3.0.3',
  info: {
    title: 'LocationApp API',
    version: '1.0.0',
    description:
      'API REST: autenticación (JWT), geocodificación inversa y CRUD de direcciones guardadas (SQLite).',
  },
  servers: [{ url: '/', description: 'Mismo origen que sirve esta documentación' }],
  tags: [
    { name: 'Auth', description: 'Registro e inicio de sesión' },
    { name: 'Location', description: 'Geocodificación inversa (JWT)' },
    { name: 'Direcciones', description: 'Direcciones guardadas por usuario (JWT)' },
    { name: 'Health', description: 'Comprobación del servicio' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
    schemas: {
      Error: {
        type: 'object',
        properties: {
          error: { type: 'string' },
          message: { type: 'string' },
        },
      },
      LoginBody: {
        type: 'object',
        required: ['username', 'password'],
        properties: {
          username: { type: 'string' },
          password: { type: 'string' },
        },
      },
      LoginResponse: {
        type: 'object',
        properties: {
          token: { type: 'string' },
          user: {
            type: 'object',
            properties: {
              id: { type: 'integer' },
              username: { type: 'string' },
            },
          },
        },
      },
      RegisterBody: {
        type: 'object',
        required: ['username', 'password'],
        properties: {
          username: { type: 'string' },
          password: { type: 'string' },
        },
      },
      LocationBody: {
        type: 'object',
        required: ['lat', 'lon'],
        properties: {
          lat: { type: 'number', description: 'Latitud WGS84' },
          lon: { type: 'number', description: 'Longitud WGS84' },
        },
      },
      LocationResponse: {
        type: 'object',
        properties: {
          address: { type: 'string' },
        },
      },
      SavedLocation: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          lat: { type: 'number' },
          lon: { type: 'number' },
          address: { type: 'string' },
          label: { type: 'string' },
          type: { type: 'string', enum: ['safe', 'unsafe', 'favorite'] },
          savedAt: { type: 'integer', description: 'Unix ms' },
          updatedAt: { type: 'integer', description: 'Unix ms (solo en respuesta PUT)' },
        },
      },
      SavedLocationCreate: {
        type: 'object',
        required: ['lat', 'lon', 'address', 'label', 'type'],
        properties: {
          lat: { type: 'number' },
          lon: { type: 'number' },
          address: { type: 'string' },
          label: { type: 'string' },
          type: { type: 'string', enum: ['safe', 'unsafe', 'favorite'] },
        },
      },
      SavedLocationUpdate: {
        type: 'object',
        description: 'Al menos un campo',
        properties: {
          lat: { type: 'number' },
          lon: { type: 'number' },
          address: { type: 'string' },
          label: { type: 'string' },
          type: { type: 'string', enum: ['safe', 'unsafe', 'favorite'] },
        },
      },
      LocationListResponse: {
        type: 'object',
        properties: {
          locations: {
            type: 'array',
            items: { $ref: '#/components/schemas/SavedLocation' },
          },
        },
      },
    },
  },
  paths: {
    '/api/health': {
      get: {
        tags: ['Health'],
        summary: 'Estado del servidor',
        responses: {
          200: {
            description: 'Servicio en ejecución',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    ok: { type: 'boolean', example: true },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Registrar usuario',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/RegisterBody' },
            },
          },
        },
        responses: {
          201: {
            description: 'Usuario creado',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    message: { type: 'string' },
                    user: {
                      type: 'object',
                      properties: {
                        id: { type: 'integer' },
                        username: { type: 'string' },
                      },
                    },
                  },
                },
              },
            },
          },
          400: { description: 'Datos inválidos', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          409: { description: 'Usuario ya existe', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        },
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Iniciar sesión (obtener JWT)',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/LoginBody' },
            },
          },
        },
        responses: {
          200: {
            description: 'Token JWT',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/LoginResponse' },
              },
            },
          },
          400: { description: 'Cuerpo inválido', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          401: { description: 'Credenciales incorrectas', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        },
      },
    },
    '/api/location': {
      post: {
        tags: ['Location'],
        summary: 'Obtener dirección a partir de coordenadas',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/LocationBody' },
            },
          },
        },
        responses: {
          200: {
            description: 'Dirección legible',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/LocationResponse' },
              },
            },
          },
          400: { description: 'Coordenadas inválidas', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          401: { description: 'Sin token o token inválido', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          502: { description: 'Fallo del servicio de geocodificación', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        },
      },
    },
    '/api/locations': {
      get: {
        tags: ['Direcciones'],
        summary: 'Listar direcciones guardadas del usuario',
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'Lista',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/LocationListResponse' },
              },
            },
          },
          401: { description: 'No autorizado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        },
      },
      post: {
        tags: ['Direcciones'],
        summary: 'Crear dirección guardada',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/SavedLocationCreate' },
            },
          },
        },
        responses: {
          201: {
            description: 'Creada',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/SavedLocation' },
              },
            },
          },
          400: { description: 'Datos inválidos', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          401: { description: 'No autorizado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        },
      },
    },
    '/api/locations/{id}': {
      put: {
        tags: ['Direcciones'],
        summary: 'Actualizar dirección',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'integer' },
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/SavedLocationUpdate' },
            },
          },
        },
        responses: {
          200: {
            description: 'Actualizada',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/SavedLocation' },
              },
            },
          },
          400: { description: 'Datos inválidos', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          401: { description: 'No autorizado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          404: { description: 'No encontrada', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        },
      },
      delete: {
        tags: ['Direcciones'],
        summary: 'Eliminar dirección',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'integer' },
          },
        ],
        responses: {
          204: { description: 'Eliminada' },
          400: { description: 'Id inválido', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          401: { description: 'No autorizado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          404: { description: 'No encontrada', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        },
      },
    },
  },
};
