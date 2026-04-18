# LocationApp

Cliente móvil (Expo / React Native) + API REST en **Express.js** con patrón **Rutas → Controladores → Modelos**, **JWT**, **middlewares** de autenticación y documentación **Swagger**.

## Requisitos previos

| Componente | Versión recomendada |
|--------------|---------------------|
| **Node.js** | **22+** en el servidor (módulo integrado `node:sqlite`; Expo en el cliente puede seguir con la versión que indique tu proyecto) |
| **npm** | 10+ |
| **Base de datos (API)** | **SQLite** en archivo `server/data/app.db`, usando el módulo integrado de Node **`node:sqlite`** (sin instalar PostgreSQL ni compilar dependencias nativas npm). |
| **Expo CLI** | Incluido vía `npx expo` |
| **Dispositivo / emulador** | Android Studio / Xcode / Expo Go / build de desarrollo |

No hace falta instalar un servidor de base de datos aparte: SQLite es un archivo local creado al arrancar el API.

**Nota:** `node:sqlite` está disponible en **Node.js 22+** (API experimental; puede mostrar un aviso al arrancar). Si usas Node 20 en el servidor, actualiza a 22 LTS o superior.

## Estructura del repositorio

- **`/`** — aplicación Expo (UI, llamadas HTTP al API).
- **`/server`** — backend Express (MVC, JWT, Swagger en `/api-docs`).

## Variables de entorno

### Raíz del proyecto (Expo) — `.env`

Copia el ejemplo y ajusta la URL según **dónde** ejecutes la app:

```bash
cp .env.example .env
```

| Variable | Descripción |
|----------|-------------|
| `EXPO_PUBLIC_API_URL` | URL base del API **sin** barra final (ej. `http://192.168.1.10:3000`). |

**Referencias rápidas:**

- **Web / iOS Simulator:** `http://localhost:3000`
- **Emulador Android:** `http://10.0.2.2:3000` (mapea al `localhost` de tu PC)
- **Teléfono físico (misma Wi‑Fi):** `http://<IP-LAN-de-tu-PC>:3000` (ej. `http://192.168.0.15:3000`)

Tras cambiar `.env`, reinicia Metro (`npx expo start`).

### Backend — `server/.env`

```bash
cp server/.env.example server/.env
```

| Variable | Descripción |
|----------|-------------|
| `PORT` | Puerto del servidor (por defecto `3000`). |
| `JWT_SECRET` | Cadena larga y aleatoria para firmar tokens (**obligatorio** en producción). |
| `JWT_EXPIRES_IN` | Duración del JWT (ej. `7d`). Opcional. |
| `NOMINATIM_USER_AGENT` | Identificador para el respaldo de geocodificación OSM (opcional). |

## Instalación y ejecución local

### 1. Backend (Express)

```bash
cd server
npm install
cp .env.example .env
# Edita .env y define JWT_SECRET
npm start
```

- API: `http://localhost:3000` (escucha en `0.0.0.0`, accesible desde la red local).
- **Swagger UI:** [http://localhost:3000/api-docs](http://localhost:3000/api-docs)
- Health: `GET /api/health`

### 2. App móvil (Expo)

En **otra terminal**, desde la raíz del repo:

```bash
npm install
cp .env.example .env
# Ajusta EXPO_PUBLIC_API_URL si no usas localhost
npx expo start
```

Elige plataforma (Android / iOS / web) desde la interfaz de Expo.

### 3. Flujo típico

1. Arranca el **servidor** antes que la app.
2. Registra un usuario desde la pantalla **Signup** o con Swagger (`POST /api/auth/register`).
3. Inicia sesión en **Login**; el token JWT se guarda en el dispositivo.
4. En **Home**, la geocodificación inversa usa `POST /api/location` con JWT. Las direcciones guardadas se persisten en **SQLite** mediante `GET/POST/PUT/DELETE /api/locations` (la app sincroniza cuando hay sesión). Si el geocodificador remoto falla, la app usa el geocodificador nativo del dispositivo.

## Requisitos técnicos del proyecto (rúbrica)

| Requisito | Implementación |
|-----------|----------------|
| **Arquitectura MVC** | `server/src/routes/` → `server/src/controllers/` → `server/src/models/` |
| **Seguridad / JWT** | `POST /api/auth/login` devuelve JWT; `server/src/middleware/authMiddleware.js` protege `POST /api/location` |
| **REST** | Verbos y códigos HTTP coherentes; cuerpos y errores en JSON |
| **Documentación de endpoints** | Especificación OpenAPI en `server/src/swaggerSpec.js` + **Swagger UI** en `/api-docs` |
| **Framework** | Express.js |

### Endpoints (resumen)

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| `GET` | `/api/health` | No | Estado del servicio |
| `POST` | `/api/auth/register` | No | Registro de usuario |
| `POST` | `/api/auth/login` | No | Login; respuesta incluye `token` |
| `POST` | `/api/location` | **JWT** | Geocodificación inversa `{ lat, lon }` → `{ address }` |
| `GET` | `/api/locations` | **JWT** | Lista de direcciones guardadas del usuario |
| `POST` | `/api/locations` | **JWT** | Crear dirección `{ lat, lon, address, label, type }` |
| `PUT` | `/api/locations/:id` | **JWT** | Actualizar campos (cualquiera de `lat`, `lon`, `address`, `label`, `type`) |
| `DELETE` | `/api/locations/:id` | **JWT** | Eliminar dirección (`204` sin cuerpo) |

Detalle de cuerpos de petición/respuesta y códigos: ver **Swagger** (`/api-docs`).

### Geocodificación

- **Principal:** API pública [Photon](https://photon.komoot.io/) (Komoot).
- **Respaldo:** Nominatim (OSM), con `User-Agent` configurable; puede rechazar peticiones según red o políticas.

---

## Qué debes hacer tú manualmente

1. **Instalar Node.js** y clonar/abrir el repo.
2. **Crear `server/.env`** con un `JWT_SECRET` seguro (no subas `.env` a git).
3. **Crear `.env` en la raíz** con `EXPO_PUBLIC_API_URL` acorde a emulador o dispositivo real (ver tabla arriba).
4. **Firewall / red:** en el teléfono, el PC debe aceptar conexiones entrantes al puerto del API (p. ej. 3000) en la Wi‑Fi local.
5. **Expo Go o dev build:** conceder **permisos de ubicación** cuando la app los pida.
6. **Primera vez:** crear cuenta en **Signup** o registrar usuario vía Swagger; luego **Login**.
7. **Producción:** cambiar `JWT_SECRET`, valorar HTTPS, límites de tasa y un servicio de mapas con términos adecuados.

---

## Scripts útiles

| Ubicación | Comando | Uso |
|-----------|---------|-----|
| Raíz | `npm start` | Inicia Expo (`expo start`) |
| Raíz | `npm run lint` | ESLint (Expo) |
| `server/` | `npm start` | Servidor API |
| `server/` | `npm run dev` | Servidor con `node --watch` |

---

## Licencia

Proyecto académico / uso educativo.
