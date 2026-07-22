# Inventory Manager (Node.js + Express + PostgreSQL)

CRUD completo de gestión de inventario: alta, edición, baja y consulta de productos, con búsqueda y alerta visual de stock bajo. Backend como API REST, frontend en HTML/CSS/JS puro consumiéndola con `fetch`.

## Estructura

```
inventory-manager-node/
├── server/                       # API REST
│   ├── src/
│   │   ├── config/db.js           # conexión a PostgreSQL (pool)
│   │   ├── controllers/           # lógica de cada endpoint
│   │   ├── routes/                # definición de rutas
│   │   └── app.js                 # configuración de Express
│   ├── db/migrations/             # SQL para crear las tablas
│   ├── .env.example
│   ├── package.json
│   └── server.js                  # punto de entrada
└── client/                       # frontend
    ├── index.html
    ├── css/style.css
    └── js/app.js                  # consumo de la API con fetch
```

## Endpoints de la API

| Método | Ruta                  | Descripción              |
|--------|-----------------------|---------------------------|
| GET    | /api/products          | Lista todos los productos (soporta `?category=`) |
| GET    | /api/products/:id       | Obtiene un producto       |
| POST   | /api/products           | Crea un producto          |
| PUT    | /api/products/:id       | Actualiza un producto     |
| DELETE | /api/products/:id       | Elimina un producto       |

## Despliegue en internet

Este proyecto está pensado para desplegarse como **un solo servicio**: Express sirve tanto la API (`/api/...`) como los archivos del frontend (`client/`). Ver la guía `DESPLIEGUE.txt` para el paso a paso completo con Render + Neon (ambos con capa gratuita).

## Cómo correrlo localmente

### 1. Instala PostgreSQL (si no lo tienes)

```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
```

### 2. Crea la base de datos

```bash
sudo -u postgres psql
```
Dentro de la consola de psql:
```sql
CREATE DATABASE inventory_db;
CREATE USER tu_usuario WITH PASSWORD 'tu_password';
GRANT ALL PRIVILEGES ON DATABASE inventory_db TO tu_usuario;
\q
```

### 3. Corre la migración (crea la tabla)

```bash
cd server
psql -U tu_usuario -d inventory_db -h localhost -f db/migrations/001_create_products.sql
```

### 4. Configura las variables de entorno

```bash
cp .env.example .env
# edita .env con tu usuario/contraseña reales de PostgreSQL
```

### 5. Instala dependencias y arranca el servidor

```bash
npm install
npm run dev
```
Debería aparecer: `✓ API corriendo en http://localhost:4000`

### 6. Abre la app

Abre `http://localhost:4000` en el navegador — el mismo servidor ya reparte el frontend. Ya no hace falta un segundo servidor aparte para el `client/`.

## Stack

- Node.js + Express
- PostgreSQL (con `pg`, sin ORM — SQL directo con queries parametrizadas para evitar inyección SQL)
- HTML / CSS / JavaScript vanilla en el frontend
- CORS habilitado para que el frontend (otro origen) pueda llamar a la API

## Próximos pasos posibles

- Desplegar la API (Render o Railway tienen planes gratuitos con PostgreSQL incluido)
- Agregar autenticación (JWT) para proteger las rutas de escritura
- Paginación si el inventario crece mucho

## Licencia

MIT
