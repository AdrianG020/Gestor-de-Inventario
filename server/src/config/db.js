// Configura la conexión a PostgreSQL usando un "pool" de conexiones.
// Un pool reutiliza conexiones en vez de abrir una nueva por cada query,
// lo cual es mucho más eficiente cuando la app tiene varios usuarios a la vez.

const { Pool } = require('pg');
require('dotenv').config();

// En tu máquina local usamos host/usuario/password sueltos (ver .env).
// En hosting en la nube (Render, Neon, Railway...) normalmente te dan
// UNA sola variable llamada DATABASE_URL con todo junto. Detectamos
// cuál está disponible y armamos el pool según corresponda.
const pool = process.env.DATABASE_URL
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      // Los hostings en la nube exigen SSL, pero con un certificado que
      // Node no reconoce por defecto. rejectUnauthorized:false le dice
      // "usa SSL igual, no valides el certificado contra una lista".
      // Es aceptable para bases de datos gestionadas como Render/Neon.
      ssl: { rejectUnauthorized: false },
    })
  : new Pool({
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      database: process.env.DB_NAME,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
    });

// Verificamos la conexión al arrancar, para fallar rápido si algo está mal
// configurado (mejor un error claro en consola que un bug raro después).
pool.connect()
  .then((client) => {
    console.log('✓ Conectado a PostgreSQL');
    client.release();
  })
  .catch((err) => {
    console.error('✗ No se pudo conectar a PostgreSQL:', err.message);
  });

module.exports = pool;
