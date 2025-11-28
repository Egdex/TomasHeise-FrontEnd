// src/componentes/layoutPublico.jsx
// Versión que BLOQUEA al Vendedor de la tienda pública

import React, { useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/authContext'; // Importamos el cerebro
import { Cabecera } from './cabecera'; 
import Footer from './footer';

export function LayoutPublico() {
  
  const { usuario } = useAuth();
  const navigate = useNavigate();

  // --- ¡AQUÍ ESTÁ EL CANDADO! ---
  useEffect(() => {
    // Si hay usuario Y su rol es VENDEDOR...
    if (usuario && usuario.rol === 'VENDEDOR') {
      // ...lo mandamos de vuelta a su jaula (el Admin)
      navigate('/admin');
    }
  }, [usuario, navigate]); // Se ejecuta cada vez que cambia el usuario

  // Si es Vendedor, retornamos null para que no alcance a ver nada
  // (mientras se hace la redirección)
  if (usuario && usuario.rol === 'VENDEDOR') {
    return null;
  }

  return (
    <div className="layout-publico-wrapper">
      <Cabecera />

      <main>
        <Outlet /> 
      </main>

      <Footer />
    </div>
  );
}