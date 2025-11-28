// src/componentes/sidebar.jsx
// (Código limpio sin "kj")

import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/authContext'; 
import '../styles/adminstyle.css'; 

export function Sidebar() {
  
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = (e) => {
    e.preventDefault();
    logout(); 
    navigate('/login');
  };

  return (
    <aside className="sidebar" aria-label="Menú">
      <div className="logo" aria-hidden="true">
        <img src="/imagenes/poyo.jpg" alt="Logo Poyo" />
        <nav className="menu">
          <ul>
            <li><Link to="/admin">Dashboard</Link></li>
            <li><Link to="/admin/productos">Productos</Link></li>
            
            {/* Solo Admin ve Usuarios */}
            {usuario && usuario.rol === 'ADMIN' && (
              <li><Link to="/admin/usuarios">Usuarios</Link></li>
            )}
            
            <hr style={{ borderColor: '#ff8ac6' }} />
            
            {/* Vendedor NO ve la tienda pública */}
            {usuario && usuario.rol !== 'VENDEDOR' && (
               <li><Link to="/">Ver Tienda (Público)</Link></li>
            )}
            
            <li>
              <a href="#" className="danger" onClick={handleLogout}>
                Cerrar Sesión
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </aside>
  );
}