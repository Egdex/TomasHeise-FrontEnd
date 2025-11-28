// src/pages/DetalleProductoPage.jsx
// Muestra el detalle de un producto

import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getProductoById } from '../services/productServices.js';
import { useCart } from '../context/cartContext.jsx';

// Estilos rápidos
const styles = {
  container: { maxWidth: '900px', margin: '40px auto', padding: '20px', display: 'flex', gap: '40px', flexWrap: 'wrap' },
  imageSection: { flex: 1, minWidth: '300px' },
  image: { width: '100%', borderRadius: '10px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' },
  infoSection: { flex: 1, display: 'flex', flexDirection: 'column', gap: '15px', minWidth: '300px' },
  title: { fontSize: '2rem', color: '#333', margin: 0 },
  price: { fontSize: '1.8rem', fontWeight: 'bold', color: '#1a73e8', margin: 0 },
  description: { fontSize: '1.1rem', color: '#666', lineHeight: '1.6' },
  stock: { fontSize: '0.9rem', color: '#888' },
  btnComprar: {
    padding: '15px 30px',
    fontSize: '18px',
    color: '#fff',
    backgroundColor: '#28a745',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    fontWeight: 'bold',
    marginTop: '20px',
    width: '100%'
  },
  backLink: { marginTop: '20px', display: 'inline-block', color: '#1a73e8', textDecoration: 'none' }
};

export function DetalleProductoPage() {
  const { id } = useParams(); // Sacamos el ID de la URL
  const { addToCart } = useCart(); 
  
  const [producto, setProducto] = useState(null);
  const [loading, setLoading] = useState(true);

  // Cargar el producto
  useEffect(() => {
    const fetchProducto = async () => {
      try {
        const data = await getProductoById(id);
        setProducto(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducto();
  }, [id]);

  if (loading) return <h2 style={{textAlign:'center', marginTop:'50px'}}>Cargando...</h2>;
  if (!producto) return <h2 style={{textAlign:'center', marginTop:'50px'}}>Producto no encontrado 😢</h2>;

  return (
    <div style={styles.container}>
      {/* Imagen */}
      <div style={styles.imageSection}>
        <img src={producto.imagen} alt={producto.nombre} style={styles.image} />
      </div>

      {/* Info */}
      <div style={styles.infoSection}>
        <h1 style={styles.title}>{producto.nombre}</h1>
        <p style={styles.price}>${producto.precio.toLocaleString()} CLP</p>
        
        <p style={styles.stock}>Stock disponible: {producto.stock} unidades</p>
        
        <div style={{ backgroundColor: '#f9f9f9', padding: '15px', borderRadius: '8px' }}>
            <h3>Descripción:</h3>
            <p style={styles.description}>{producto.descripcion}</p>
        </div>

        <button 
          style={styles.btnComprar}
          onClick={() => addToCart(producto)}
        >
          Añadir al Carrito 🛒
        </button>

        <Link to="/productos" style={styles.backLink}>
          &larr; Volver al catálogo
        </Link>
      </div>
    </div>
  );
}