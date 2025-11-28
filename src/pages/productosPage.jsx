// src/pages/productosPage.jsx
// Catálogo con botón "Ver Detalles"

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getProductosPublic } from '../services/productServices.js';

export function Productos() {
  
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cargarProductos = async () => {
      try {
        const data = await getProductosPublic();
        setProductos(data);
      } catch (error) {
        console.error("Error al cargar productos:", error);
      } finally {
        setLoading(false);
      }
    };
    cargarProductos();
  }, []);

  return (
    <section>
      <h2 style={{ textAlign: 'center', margin: '30px 0' }}>Todos Nuestros Productos</h2>
      
      <div style={{ textAlign: 'center' }}>
        
        {loading ? <p>Cargando...</p> : (
          productos.map((prod) => (
            <div className="producto" key={prod.id}>
              
              <img src={prod.imagen} alt={prod.nombre} />
              
              <h3><Link to={`/producto/${prod.id}`}>{prod.nombre}</Link></h3>
              
              <p>{prod.descripcion}</p>
              <p className="precio">${prod.precio.toLocaleString()} CLP</p>
              
              {/* --- BOTÓN VER DETALLES --- */}
              <Link 
                to={`/producto/${prod.id}`}
                className="btn-comprar"
                style={{ textDecoration: 'none', display: 'inline-block' }}
              >
                Ver Detalles
              </Link>
            </div>
          ))
        )}
        
      </div>
    </section>
  );
}