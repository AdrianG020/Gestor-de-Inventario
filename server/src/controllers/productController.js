const pool = require('../config/db');

// GET /api/products
// Lista todos los productos. Soporta un filtro opcional por categoría:
// GET /api/products?category=perifericos
async function getProducts(req, res) {
  try {
    const { category } = req.query;

    const query = category
      ? { text: 'SELECT * FROM products WHERE category = $1 ORDER BY id', values: [category] }
      : { text: 'SELECT * FROM products ORDER BY id' };

    const result = await pool.query(query);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener los productos' });
  }
}

// GET /api/products/:id
async function getProductById(req, res) {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM products WHERE id = $1', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener el producto' });
  }
}

// POST /api/products
async function createProduct(req, res) {
  try {
    const { name, sku, category, quantity, price } = req.body;

    // Validación básica: sin esto, la base de datos podría rechazar el
    // insert con un error confuso en vez de un mensaje claro para quien usa la API.
    if (!name || !sku) {
      return res.status(400).json({ error: 'name y sku son obligatorios' });
    }

    const result = await pool.query(
      `INSERT INTO products (name, sku, category, quantity, price)
       VALUES ($1, $2, COALESCE($3, 'general'), COALESCE($4, 0), COALESCE($5, 0))
       RETURNING *`,
      [name, sku, category, quantity, price]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    // El código 23505 de PostgreSQL significa "violación de restricción única"
    // (en este caso, un SKU repetido).
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Ya existe un producto con ese SKU' });
    }
    console.error(err);
    res.status(500).json({ error: 'Error al crear el producto' });
  }
}

// PUT /api/products/:id
async function updateProduct(req, res) {
  try {
    const { id } = req.params;
    const { name, sku, category, quantity, price } = req.body;

    const result = await pool.query(
      `UPDATE products
       SET name = $1, sku = $2, category = $3, quantity = $4, price = $5, updated_at = now()
       WHERE id = $6
       RETURNING *`,
      [name, sku, category, quantity, price, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Ya existe un producto con ese SKU' });
    }
    console.error(err);
    res.status(500).json({ error: 'Error al actualizar el producto' });
  }
}

// DELETE /api/products/:id
async function deleteProduct(req, res) {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM products WHERE id = $1 RETURNING id', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al eliminar el producto' });
  }
}

module.exports = { getProducts, getProductById, createProduct, updateProduct, deleteProduct };
