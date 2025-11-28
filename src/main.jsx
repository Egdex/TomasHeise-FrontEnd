// src/main.jsx
// CON RUTAS DE DETALLE

import React from 'react';
import ReactDOM from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';

import './styles/estilos.css';

// --- Públicos ---
import { LayoutPublico } from './componentes/layoutPublico.jsx';
import { HomePage } from './pages/homePage.jsx';
import { Productos } from './pages/productosPage.jsx';
import { BlogPage } from './pages/blogPage.jsx';
import { CarritoPage } from './pages/carritoPage.jsx';
import { LoginPage } from './pages/loginPage.jsx';
import { RegistroPage } from './pages/registroPage.jsx';
import { CheckoutPage } from './pages/CheckoutPage.jsx';
import { DetalleBlogPage } from './pages/DetalleBlogPage.jsx';

// --- ¡IMPORTAMOS LA NUEVA PÁGINA! ---
import { DetalleProductoPage } from './pages/DetalleProductoPage.jsx';

// --- Admin ---
import { LayoutAdmin } from './componentes/layoutAdmin.jsx';
import { DashboardPage } from './pages/dashboardPage.jsx';
import { AdminProductosPage } from './pages/adminProductosPage.jsx';
import { AdminUsuariosPage } from './pages/adminUsuariosPage.jsx';

// --- Contexts ---
import { AuthProvider } from './context/authContext.jsx';
import { CartProvider } from './context/cartContext.jsx';
import { RutaProtegida } from './componentes/rutaProtegida.jsx';

const router = createBrowserRouter([
  {
    path: '/',
    element: <LayoutPublico />, 
    children: [
      { index: true, element: <HomePage /> },
      { path: 'productos', element: <Productos /> },
      { path: 'blog', element: <BlogPage /> },
      { path: 'blog/:idPost', element: <DetalleBlogPage /> },
      { path: 'carrito', element: <CarritoPage /> },
      { path: 'login', element: <LoginPage /> },
      { path: 'registro', element: <RegistroPage /> },
      { path: 'comprar', element: <CheckoutPage /> },
      
      // --- ¡LA RUTA NUEVA! ---
      { path: 'producto/:id', element: <DetalleProductoPage /> },
    ],
  },
  {
    path: '/',
    element: <RutaProtegida />,
    children: [
      {
        path: '/admin',
        element: <LayoutAdmin />, 
        children: [
          { index: true, element: <DashboardPage /> },
          { path: 'productos', element: <AdminProductosPage /> },
          { path: 'usuarios', element: <AdminUsuariosPage /> },
        ]
      }
    ]
  }
]);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <CartProvider> 
        <RouterProvider router={router} />
      </CartProvider>
    </AuthProvider>
  </React.StrictMode>
);