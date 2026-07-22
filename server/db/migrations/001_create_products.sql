-- Migración inicial: crea la tabla de productos para el inventario.
-- Correr con: psql -U tu_usuario -d inventory_db -f db/migrations/001_create_products.sql

CREATE TABLE IF NOT EXISTS products (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(120)  NOT NULL,
  sku         VARCHAR(40)   NOT NULL UNIQUE,   -- código único de producto
  category    VARCHAR(60)   NOT NULL DEFAULT 'general',
  quantity    INTEGER       NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  price       NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (price >= 0),
  created_at  TIMESTAMPTZ   NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ   NOT NULL DEFAULT now()
);

-- Índice para buscar rápido por categoría (útil cuando el inventario crece)
CREATE INDEX IF NOT EXISTS idx_products_category ON products (category);

-- Datos de ejemplo, para que la app no arranque vacía
INSERT INTO products (name, sku, category, quantity, price) VALUES
  ('Teclado mecánico', 'TEC-001', 'periféricos', 15, 45.99),
  ('Monitor 24"',       'MON-024', 'pantallas',    8, 129.50),
  ('Mouse inalámbrico', 'MOU-010', 'periféricos', 32, 19.99)
ON CONFLICT (sku) DO NOTHING;
