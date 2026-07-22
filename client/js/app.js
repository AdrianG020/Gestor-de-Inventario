// ---------- Tema claro/oscuro ----------
const root = document.documentElement;
const themeToggle = document.getElementById('themeToggle');

const storedTheme = localStorage.getItem('theme');
const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
root.setAttribute('data-theme', storedTheme || (prefersLight ? 'light' : 'dark'));

themeToggle.addEventListener('click', () => {
  const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  root.setAttribute('data-theme', next);
  localStorage.setItem('theme', next);
});

// Como ahora el mismo servidor Express reparte el frontend Y la API,
// usamos una ruta relativa: funciona igual en tu máquina que ya publicado
// en internet, sin tener que cambiar nada al desplegar.
const API_URL = '/api/products';

const form = document.getElementById('productForm');
const formTitle = document.getElementById('formTitle');
const formMsg = document.getElementById('formMsg');
const submitBtn = document.getElementById('submitBtn');
const cancelEditBtn = document.getElementById('cancelEdit');
const productIdInput = document.getElementById('productId');
const searchInput = document.getElementById('searchInput');
const tbody = document.getElementById('productsBody');
const emptyMsg = document.getElementById('emptyMsg');

let allProducts = []; // guardamos la última lista cargada, para poder filtrar sin volver a pedirle todo al servidor

// ---------- Cargar y pintar productos ----------

async function loadProducts() {
  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error('No se pudo cargar el inventario');
    allProducts = await res.json();
    renderProducts(allProducts);
  } catch (err) {
    formMsg.textContent = `Error: ${err.message}. ¿Está corriendo el servidor (npm run dev)?`;
    formMsg.className = 'formMsg is-error';
  }
}

function renderProducts(products) {
  tbody.innerHTML = '';

  if (products.length === 0) {
    emptyMsg.hidden = false;
    return;
  }
  emptyMsg.hidden = true;

  for (const p of products) {
    const tr = document.createElement('tr');
    const lowStock = p.quantity <= 5; // umbral simple de "stock bajo"

    tr.innerHTML = `
      <td>${escapeHtml(p.name)}</td>
      <td><span class="qty">${escapeHtml(p.sku)}</span></td>
      <td>${escapeHtml(p.category)}</td>
      <td><span class="qty ${lowStock ? 'qty--low' : ''}">${p.quantity}</span></td>
      <td>$${Number(p.price).toFixed(2)}</td>
      <td>
        <div class="row-actions">
          <button class="iconbtn" data-action="edit" data-id="${p.id}">Editar</button>
          <button class="iconbtn iconbtn--danger" data-action="delete" data-id="${p.id}">Eliminar</button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  }
}

// Evita que texto ingresado por el usuario rompa el HTML o inyecte scripts
function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str ?? '';
  return div.innerHTML;
}

// ---------- Crear / actualizar ----------

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const payload = {
    name: document.getElementById('name').value.trim(),
    sku: document.getElementById('sku').value.trim(),
    category: document.getElementById('category').value.trim() || 'general',
    quantity: Number(document.getElementById('quantity').value),
    price: Number(document.getElementById('price').value),
  };

  const editingId = productIdInput.value;
  const isEditing = Boolean(editingId);

  try {
    const res = await fetch(isEditing ? `${API_URL}/${editingId}` : API_URL, {
      method: isEditing ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    if (!res.ok) throw new Error(data.error || 'Algo salió mal');

    formMsg.textContent = isEditing ? 'Producto actualizado ✓' : 'Producto creado ✓';
    formMsg.className = 'formMsg is-ok';
    resetForm();
    loadProducts();
  } catch (err) {
    formMsg.textContent = err.message;
    formMsg.className = 'formMsg is-error';
  }
});

function resetForm() {
  form.reset();
  productIdInput.value = '';
  formTitle.textContent = 'Nuevo producto';
  submitBtn.textContent = 'Guardar';
  cancelEditBtn.hidden = true;
}

cancelEditBtn.addEventListener('click', resetForm);

// ---------- Editar / eliminar (delegación de eventos) ----------
// En vez de poner un listener por cada botón de la tabla (que se recrea
// constantemente), escuchamos un solo click en el tbody y revisamos qué
// botón se apretó. Esto es más eficiente y evita fugas de memoria.

tbody.addEventListener('click', async (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;

  const id = btn.dataset.id;
  const product = allProducts.find((p) => String(p.id) === id);

  if (btn.dataset.action === 'edit') {
    productIdInput.value = product.id;
    document.getElementById('name').value = product.name;
    document.getElementById('sku').value = product.sku;
    document.getElementById('category').value = product.category;
    document.getElementById('quantity').value = product.quantity;
    document.getElementById('price').value = product.price;

    formTitle.textContent = `Editando: ${product.name}`;
    submitBtn.textContent = 'Actualizar';
    cancelEditBtn.hidden = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (btn.dataset.action === 'delete') {
    if (!confirm(`¿Eliminar "${product.name}"? Esta acción no se puede deshacer.`)) return;

    try {
      const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      if (!res.ok && res.status !== 204) throw new Error('No se pudo eliminar');
      loadProducts();
    } catch (err) {
      formMsg.textContent = err.message;
      formMsg.className = 'formMsg is-error';
    }
  }
});

// ---------- Búsqueda (filtra en el navegador, sin llamar al servidor) ----------

searchInput.addEventListener('input', () => {
  const term = searchInput.value.toLowerCase().trim();
  const filtered = allProducts.filter(
    (p) => p.name.toLowerCase().includes(term) || p.category.toLowerCase().includes(term)
  );
  renderProducts(filtered);
});

// ---------- Arranque ----------
loadProducts();
