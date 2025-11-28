// src/componentes/rutaProtegida.jsx
// VERSIÓN MEJORADA: ¡Solo deja pasar a ADMIN y VENDEDOR!

import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/authContext';

export function RutaProtegida() {

  const { usuario } = useAuth();

  // 1. Si NO hay usuario (no se ha logueado), para afuera.
  if (!usuario) {
    return <Navigate to="/login" replace />;
  }

  // 2. Si SÍ hay usuario, pero es un simple CLIENTE...
  // ¡No tiene nada que hacer en el admin! Lo mandamos a la tienda.
  if (usuario.rol === 'CLIENTE') {
    return <Navigate to="/" replace />;
  }

  // 3. Si es ADMIN o VENDEDOR, pase usted.
  return <Outlet />; 
}