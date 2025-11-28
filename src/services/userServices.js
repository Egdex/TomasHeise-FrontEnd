// src/services/userServices.js
// VERSIÓN FINAL (Con el parche para crear usuario desde Admin)

const API_URL = 'http://localhost:8080';

// Helper para el header (Token)
const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  return token ? { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' } : { 'Content-Type': 'application/json' };
};

// ======================================================
// === LOGIN (Por si acaso lo usas desde acá) ===
// ======================================================
export const loginUser = async (credentials) => {
  const response = await fetch(`${API_URL}/api/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials)
  });
  
  if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || 'Credenciales incorrectas');
  }
  return await response.json();
};

// ======================================================
// === REGISTRO PÚBLICO (Funciona) ===
// ======================================================
export const registrarUsuarioPublico = async (nuevoUsuario) => {
  const response = await fetch(`${API_URL}/api/usuarios/registro`, { 
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(nuevoUsuario) 
  });
  
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || "Error al registrar");
  }
  return await response.text(); 
};

// ======================================================
// === ADMIN USUARIOS (Gestión) ===
// ======================================================

export const getUsuariosAdmin = async () => {
  // Listar usa la ruta de admin (que sí funciona)
  const response = await fetch(`${API_URL}/api/v1/admin/usuarios`, {
    headers: getAuthHeader()
  });
  if (!response.ok) throw new Error('Error al cargar usuarios');
  return await response.json();
};

export const crearUsuarioAdmin = async (usuario) => {
  // --- ¡EL ARREGLO MÁGICO! ---
  // Como /api/v1/admin/usuarios da error 405 (No permite POST),
  // usamos la ruta PÚBLICA de registro que sabemos que funciona.
  const response = await fetch(`${API_URL}/api/usuarios/registro`, {
    method: 'POST',
    headers: getAuthHeader(), // Mandamos token igual por si acaso
    body: JSON.stringify(usuario)
  });

  if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || "Error creando usuario");
  }
  
  // Devolvemos un objeto dummy para que el frontend quede feliz
  return { mensaje: "Usuario creado con éxito" };
};

export const deleteUsuarioAdmin = async (id) => {
  const response = await fetch(`${API_URL}/api/v1/admin/usuarios/${id}`, {
    method: 'DELETE',
    headers: getAuthHeader()
  });
  if (!response.ok) throw new Error("Error al eliminar");
  return true;
};

export const updateUsuarioAdmin = async (id, data) => {
  const response = await fetch(`${API_URL}/api/v1/admin/usuarios/${id}`, {
    method: 'PUT',
    headers: getAuthHeader(),
    body: JSON.stringify(data)
  });
  if (!response.ok) throw new Error("Error al actualizar");
  return await response.json();
};

// ======================================================
// === DROPDOWNS (Rutas Simples) ===
// ======================================================
export const getRegiones = async () => {
  const response = await fetch(`${API_URL}/api/regions`); 
  if (!response.ok) throw new Error('Error regiones');
  return await response.json();
};

export const getComunas = async () => {
  const response = await fetch(`${API_URL}/api/comunas`);
  if (!response.ok) throw new Error('Error comunas');
  return await response.json();
};