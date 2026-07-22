const express = require('express');
const cors = require('cors');
const path = require('path');
const productRoutes = require('./routes/productRoutes');

const app = express();

app.use(cors());           // permite llamadas desde otros orígenes (útil en desarrollo)
app.use(express.json());   // permite leer JSON en el body de las peticiones

// Ruta de salud, útil para verificar que el servidor responde
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Todas las rutas de productos cuelgan de /api/products
app.use('/api/products', productRoutes);

// Sirve los archivos del frontend (client/) como si fueran una página normal.
// Así el mismo servidor Express reparte HTML/CSS/JS Y responde la API:
// un solo proceso, un solo puerto, un solo lugar donde desplegar.
const clientPath = path.join(__dirname, '../../client');
app.use(express.static(clientPath));

// Si alguien pide una ruta que no es de la API y no es un archivo estático,
// le devolvemos igual el index.html (útil para que "/" siempre funcione).
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  res.sendFile(path.join(clientPath, 'index.html'));
});

// A partir de aquí, si llega algo que no coincidió con nada de arriba
// y empieza con /api/, es que esa ruta de la API no existe.
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

module.exports = app;
