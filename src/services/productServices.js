// src/services/productServices.js
// VERSIÓN FINAL (Incluye getProductoById para el detalle)

const API_URL = 'http://localhost:8080';

const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  return token ? { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' } : { 'Content-Type': 'application/json' };
};

// ======================================================
// === FUNCIONES PÚBLICAS (Tienda) ===
// ======================================================

export const getProductosPublic = async () => {
  const response = await fetch(`${API_URL}/api/productos`);
  if (!response.ok) throw new Error('Error productos');
  return await response.json();
};

// --- ¡ESTA ES LA NUEVA FUNCIÓN! ---
export const getProductoById = async (id) => {
  const response = await fetch(`${API_URL}/api/productos/${id}`);
  if (!response.ok) throw new Error('Producto no encontrado');
  return await response.json();
};

// ======================================================
// === FUNCIONES DE ADMIN (Con Token/Cookie) ===
// ======================================================

export const getProductosAdmin = async () => {
  const response = await fetch(`${API_URL}/api/productos`, {
    headers: getAuthHeader()
  });
  if (!response.ok) throw new Error('Error productos admin');
  return await response.json();
};

export const guardarProductoAdmin = async (producto) => {
  const response = await fetch(`${API_URL}/api/productos`, {
    method: 'POST',
    headers: getAuthHeader(),
    body: JSON.stringify(producto) 
  });
  if (!response.ok) throw new Error("Error al guardar");
  return await response.json();
};

export const updateProductoAdmin = async (id, producto) => {
  const response = await fetch(`${API_URL}/api/productos/${id}`, {
    method: 'PUT',
    headers: getAuthHeader(),
    body: JSON.stringify(producto) 
  });
  if (!response.ok) throw new Error("Error al actualizar");
  return await response.json();
};

export const deleteProductoAdmin = async (id) => {
  const response = await fetch(`${API_URL}/api/productos/${id}`, {
    method: 'DELETE',
    headers: getAuthHeader()
  });
  if (!response.ok) throw new Error("Error al eliminar");
  return true;
};