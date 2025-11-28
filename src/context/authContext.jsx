// src/context/authContext.jsx
// VERSIÓN FINAL (Sin trampas, respeta el rol real)

import React, { createContext, useState, useContext } from 'react';

const API_URL = 'http://localhost:8080';

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  
  const [usuario, setUsuario] = useState(() => {
    try {
      const savedUser = localStorage.getItem('usuario');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch (error) {
      return null;
    }
  });

  const login = async (email, password) => {
    try {
      const response = await fetch(`${API_URL}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      if (response.ok) {
        const data = await response.json(); 
        
        // Guardamos token si viene
        if (data.token) {
           localStorage.setItem('token', data.token);
        }
        
        // --- ¡AQUÍ CORREGIMOS EL ERROR! ---
        // Ya no inventamos un usuario Admin falso.
        // Usamos SOLO los datos que vienen del backend.
        // El backend debe enviar 'email', 'rol', 'nombre', etc.
        
        if (data.email && data.rol) {
            const usuarioReal = {
                email: data.email,
                rol: data.rol, // 'ADMIN' o 'CLIENTE'
                nombre: data.nombre || data.nombreCompleto // Ajustar según backend
            };

            setUsuario(usuarioReal);
            localStorage.setItem('usuario', JSON.stringify(usuarioReal));
            
            // Devolvemos el usuario completo para que loginPage sepa qué hacer
            return usuarioReal; 
        }
      }
      
      setUsuario(null);
      localStorage.removeItem('usuario');
      localStorage.removeItem('token');
      return null; // Falló

    } catch (error) {
      console.error("Error login:", error);
      return null;
    }
  };

  const logout = () => {
    localStorage.removeItem('usuario');
    localStorage.removeItem('token');
    setUsuario(null);
  };

  const valor = { usuario, login, logout };

  return (
    <AuthContext.Provider value={valor}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);