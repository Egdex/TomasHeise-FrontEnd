// src/pages/registroPage.jsx
// VERSIÓN LIMPIA (Sin mensajes de hack)

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom'; // ¡Importamos useNavigate!
import { 
    registrarUsuarioPublico, 
    getRegiones, 
    getComunas 
} from '../services/userServices.js';

// --- Estilos ---
const styles = {
  formContainer: { maxWidth: '500px', margin: '40px auto', padding: '25px', backgroundColor: '#f9f9f9', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' },
  form: { display: 'flex', flexDirection: 'column', gap: '15px' },
  input: { width: '100%', padding: '10px 12px', fontSize: '16px', border: '1px solid #ccc', borderRadius: '5px', boxSizing: 'border-box' },
  select: { width: '100%', padding: '10px 12px', fontSize: '16px', border: '1px solid #ccc', borderRadius: '5px', backgroundColor: '#fff' },
  button: { padding: '12px 20px', fontSize: '16px', color: '#fff', backgroundColor: '#1a73e8', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' },
  buttonDisabled: { backgroundColor: '#aaa' },
  error: { color: 'red', margin: 0 }
};

export function RegistroPage() {
    
    const navigate = useNavigate(); // Para redirigir al login

    const [formData, setFormData] = useState({
        run: '', nombre: '', apellidos: '', email: '', 
        password: '', direccion: '',
        regionId: '', comunaId: ''
    });

    const [regiones, setRegiones] = useState([]);
    const [comunasMasterList, setComunasMasterList] = useState([]);
    const [comunasFiltradas, setComunasFiltradas] = useState([]);
    
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Carga inicial
    useEffect(() => {
        const cargarDatos = async () => {
            setLoading(true);
            try {
                const [regionesData, comunasData] = await Promise.all([
                    getRegiones(), getComunas()
                ]);
                setRegiones(regionesData);
                setComunasMasterList(comunasData);
                setError(null);
            } catch (err) {
                console.error(err);
                setError('Error de conexión con el servidor.');
            } finally {
                setLoading(false);
            }
        };
        cargarDatos();
    }, []);

    // Filtro de comunas
    useEffect(() => {
        if (formData.regionId) {
            const filtradas = comunasMasterList.filter(comuna => 
                comuna.region.id === parseInt(formData.regionId)
            );
            setComunasFiltradas(filtradas);
        } else {
            setComunasFiltradas([]);
        }
    }, [formData.regionId, comunasMasterList]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prevState => ({ ...prevState, [name]: value }));
        if (name === 'regionId') {
            setFormData(prevState => ({ ...prevState, regionId: value, comunaId: '' }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault(); 
        const payload = {
            run: formData.run,
            nombre: formData.nombre,
            apellidos: formData.apellidos,
            email: formData.email,
            password: formData.password,
            direccion: formData.direccion,
            estado: true, 
            region: { id: parseInt(formData.regionId, 10) },
            comuna: { id: parseInt(formData.comunaId, 10) },
            rol: 'CLIENTE' // Rol por defecto para gente de internet
        };

        try {
            await registrarUsuarioPublico(payload);
            // --- MENSAJE NORMAL ---
            alert('¡Cuenta creada con éxito! Ahora puedes iniciar sesión.');
            navigate('/login'); // Te lleva al login
            
        } catch (error) {
            console.error('Error en handleSubmit:', error);
            alert(`Error al crear la cuenta: ${error.message || error}`);
        }
    };

    return (
        <section style={styles.formContainer}>
            <h2 style={{ textAlign: 'center', color: '#333' }}>Crear Cuenta</h2>
            
            <form onSubmit={handleSubmit} style={styles.form}>
                <input style={styles.input} name="run" value={formData.run} onChange={handleChange} placeholder="RUN (12345678-9)" required />
                <input style={styles.input} name="nombre" value={formData.nombre} onChange={handleChange} placeholder="Nombre" required />
                <input style={styles.input} name="apellidos" value={formData.apellidos} onChange={handleChange} placeholder="Apellidos" required />
                <input style={styles.input} type="email" name="email" value={formData.email} onChange={handleChange} placeholder="Email" required />
                <input style={styles.input} type="password" name="password" value={formData.password} onChange={handleChange} placeholder="Contraseña" required />
                <input style={styles.input} name="direccion" value={formData.direccion} onChange={handleChange} placeholder="Dirección" required />
                
                <select style={styles.select} name="regionId" value={formData.regionId} onChange={handleChange} required>
                    <option value="">{loading ? 'Cargando...' : 'Seleccione Región'}</option>
                    {regiones.map(region => (
                        <option key={region.id} value={region.id}>{region.nombre}</option>
                    ))}
                </select>
                
                <select style={styles.select} name="comunaId" value={formData.comunaId} onChange={handleChange} required disabled={!formData.regionId}>
                    <option value="">Seleccione Comuna</option>
                    {comunasFiltradas.map(comuna => (
                        <option key={comuna.id} value={comuna.id}>{comuna.nombre}</option>
                    ))}
                </select>
                
                {error && <p style={styles.error}>{error}</p>}
                
                <button type="submit" style={ loading ? {...styles.button, ...styles.buttonDisabled} : styles.button } disabled={loading}>
                    Registrarme
                </button>
            </form>
        </section>
    );
}