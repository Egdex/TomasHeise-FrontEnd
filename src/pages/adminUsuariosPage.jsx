// src/pages/adminUsuariosPage.jsx
// VERSIÓN FINAL (Con validación frontend para evitar errores feos)

import React, { useState, useEffect, useContext } from 'react';
import '../styles/userstyle.css';
import { AuthContext } from '../context/authContext.jsx';

import { 
    getUsuariosAdmin, 
    crearUsuarioAdmin, 
    deleteUsuarioAdmin,
    updateUsuarioAdmin,
    getRegiones,
    getComunas
} from '../services/userServices.js';

// Formulario limpio
const FORMULARIO_VACIO = {
    run: '', nombre: '', apellidos: '', email: '', 
    password: '', rol: 'CLIENTE', regionId: '', 
    comunaId: '', direccion: ''
};

export function AdminUsuariosPage() {

  const { usuario } = useContext(AuthContext);

  const [usuarios, setUsuarios] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errores, setErrores] = useState({}); // Aquí guardamos los mensajes rojos

  // Estados del formulario
  const [nuevoUsuario, setNuevoUsuario] = useState(FORMULARIO_VACIO);
  const [isEditing, setIsEditing] = useState(false); 
  const [currentUserId, setCurrentUserId] = useState(null); 

  const [regiones, setRegiones] = useState([]);
  const [comunasMasterList, setComunasMasterList] = useState([]);
  const [comunasDisponibles, setComunasDisponibles] = useState([]);
  
  // Carga inicial
  useEffect(() => {
    if (usuario) { 
      cargarUsuarios();
      cargarDatosFormulario();
    }
  }, [usuario]);

  const cargarUsuarios = async () => {
    setLoading(true);
    try {
      const data = await getUsuariosAdmin();
      setUsuarios(data);
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const cargarDatosFormulario = async () => {
    try {
        const [regionesData, comunasData] = await Promise.all([
            getRegiones(), getComunas() 
        ]);
        setRegiones(regionesData);
        setComunasMasterList(comunasData);
    } catch (err) {
        console.error(err);
    }
  };

  useEffect(() => {
    if (nuevoUsuario.regionId) {
        const filtradas = comunasMasterList.filter(comuna => 
            comuna.region?.id === parseInt(nuevoUsuario.regionId)
        );
        setComunasDisponibles(filtradas);
    } else {
        setComunasDisponibles([]);
    }
  }, [nuevoUsuario.regionId, comunasMasterList]);

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setNuevoUsuario((prev) => ({ ...prev, [name]: value }));
    if (name === "regionId") {
      setNuevoUsuario((prev) => ({ ...prev, comunaId: "" }));
    }
  };

  // --- ¡AQUÍ ESTÁ LA VALIDACIÓN QUE FALTABA! ---
  const validarFormulario = () => {
    let nuevosErrores = {};
    
    if (!nuevoUsuario.run.trim()) nuevosErrores.run = "El RUN es obligatorio";
    if (!nuevoUsuario.nombre.trim()) nuevosErrores.nombre = "El Nombre es obligatorio";
    if (!nuevoUsuario.apellidos.trim()) nuevosErrores.apellidos = "Los Apellidos son obligatorios";
    if (!nuevoUsuario.email.trim()) nuevosErrores.email = "El Email es obligatorio";
    if (!nuevoUsuario.direccion.trim()) nuevosErrores.direccion = "La dirección es obligatoria";
    
    if (!isEditing && !nuevoUsuario.password.trim()) {
        nuevosErrores.password = "La contraseña es obligatoria";
    }
    
    if (!nuevoUsuario.regionId) nuevosErrores.regionId = "Seleccione una región";
    if (!nuevoUsuario.comunaId) nuevosErrores.comunaId = "Seleccione una comuna";

    setErrores(nuevosErrores);
    // Si el objeto 'nuevosErrores' tiene llaves, es que hay error.
    return Object.keys(nuevosErrores).length === 0;
  };
  // ----------------------------------------------

  const handleAbrirModalCrear = () => {
    setIsEditing(false);
    setNuevoUsuario(FORMULARIO_VACIO);
    setErrores({});
    setModalVisible(true);
  };

  const handleAbrirModalEditar = (user) => {
    setIsEditing(true);
    setCurrentUserId(user.id);
    setNuevoUsuario({
      run: user.run,
      nombre: user.nombre,
      apellidos: user.apellidos,
      email: user.email,
      password: '', 
      rol: user.rol,
      direccion: user.direccion || '',
      regionId: user.region?.id || '', 
      comunaId: user.comuna?.id || '',
    });
    setErrores({});
    setModalVisible(true);
  };

  const handleCerrarModal = () => setModalVisible(false);

  // --- SUBMIT CON VALIDACIÓN ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // 1. ¡Validamos antes de enviar!
    if (!validarFormulario()) {
        return; // Si hay errores, paramos aquí y no llamamos al backend.
    }
    
    const payload = {
      run: nuevoUsuario.run,
      nombre: nuevoUsuario.nombre,
      apellidos: nuevoUsuario.apellidos,
      email: nuevoUsuario.email,
      rol: nuevoUsuario.rol, 
      estado: true,
      direccion: nuevoUsuario.direccion,
      comuna: { "id": parseInt(nuevoUsuario.comunaId) },
      region: { "id": parseInt(nuevoUsuario.regionId) }
    };

    if (nuevoUsuario.password) {
      payload.password = nuevoUsuario.password;
    }

    try {
      if (isEditing) {
        await updateUsuarioAdmin(currentUserId, payload);
        alert("¡Usuario actualizado con éxito!");
      } else {
        await crearUsuarioAdmin(payload);
        alert("¡Usuario creado con éxito!");
      }
      
      handleCerrarModal();
      cargarUsuarios();

    } catch (error) {
      console.error("Error al guardar:", error);
      // Esto atrapa el error rojo feo si llegara a pasar
      setErrores({ general: "Error del servidor: Verifique los datos." });
    }
  };

  const handleBorrarUsuario = async (id) => {
    if (window.confirm(`¿Seguro que quieres eliminar al usuario ID ${id}?`)) {
      try {
        await deleteUsuarioAdmin(id);
        alert('Usuario eliminado');
        cargarUsuarios(); 
      } catch (error) {
        alert(`Error al eliminar: ${error.message}`);
      }
    }
  };
  
  if (!usuario) {
    return <h2>Acceso Denegado.</h2>;
  }

  return (
    <div className="menusito"> 
      <header className="la barrita de arriba"><h1>Usuarios</h1></header>
      <main className="el coso que muestra el otro coso">
        
        <button id="btnAgregarUsuario" className="button" onClick={handleAbrirModalCrear}>
          Agregar Usuario
        </button>
        
        <section className="card">
          <h2>Lista de Usuarios</h2>
          <table id="tablaUsuarios" className="table">
            <thead>
              <tr>
                <th>RUN</th>
                <th>Nombre</th>
                <th>Correo</th>
                <th>Rol</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="5">Cargando...</td></tr>
              ) : (
                usuarios.map((user) => (
                  <tr key={user.id}>
                    <td>{user.run}</td>
                    <td>{user.nombre} {user.apellidos}</td>
                    <td>{user.email}</td>
                    <td>{user.rol}</td>
                    <td>
                      <button onClick={() => handleAbrirModalEditar(user)}>✏️</button>
                      <button onClick={() => handleBorrarUsuario(user.id)}>🗑️</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </section>
      </main>

      {modalVisible && (
        <div id="modalUsuario" className="modal">
          <div className="modal-content card">
            
            <h2>{isEditing ? 'Modificar Usuario' : 'Agregar Usuario'}</h2>
            
            {/* Mostramos error general si el backend explota */}
            {errores.general && <p style={{color: 'red', fontWeight: 'bold'}}>{errores.general}</p>}

            <form onSubmit={handleSubmit}>
              
              <label>RUN <input name="run" value={nuevoUsuario.run} onChange={handleFormChange} /></label>
              {errores.run && <p style={{color: 'red', fontSize: '12px'}}>{errores.run}</p>}

              <label>Nombre <input name="nombre" value={nuevoUsuario.nombre} onChange={handleFormChange} /></label>
              {errores.nombre && <p style={{color: 'red', fontSize: '12px'}}>{errores.nombre}</p>}

              <label>Apellidos <input name="apellidos" value={nuevoUsuario.apellidos} onChange={handleFormChange} /></label>
              {errores.apellidos && <p style={{color: 'red', fontSize: '12px'}}>{errores.apellidos}</p>}

              <label>Correo <input type="email" name="email" value={nuevoUsuario.email} onChange={handleFormChange} /></label>
              {errores.email && <p style={{color: 'red', fontSize: '12px'}}>{errores.email}</p>}

              <label>Contraseña 
                <input type="password" name="password" value={nuevoUsuario.password} onChange={handleFormChange} 
                       placeholder={isEditing ? '(Opcional)' : ''} />
              </label>
              {errores.password && <p style={{color: 'red', fontSize: '12px'}}>{errores.password}</p>}

              <label>Dirección <input name="direccion" value={nuevoUsuario.direccion} onChange={handleFormChange} /></label>
              {errores.direccion && <p style={{color: 'red', fontSize: '12px'}}>{errores.direccion}</p>}

              <label>Rol
                <select name="rol" value={nuevoUsuario.rol} onChange={handleFormChange}>
                  <option value="CLIENTE">Cliente</option>
                  <option value="ADMIN">Administrador</option>
                  <option value="VENDEDOR">Vendedor</option>
                </select>
              </label>

              <label>Región
                <select name="regionId" value={nuevoUsuario.regionId} onChange={handleFormChange}>
                  <option value="">Seleccione región</option>
                  {regiones.map((region) => (
                    <option key={region.id} value={region.id}>{region.nombre}</option>
                  ))}
                </select>
              </label>
              {errores.regionId && <p style={{color: 'red', fontSize: '12px'}}>{errores.regionId}</p>}

              <label>Comuna
                <select name="comunaId" value={nuevoUsuario.comunaId} onChange={handleFormChange} disabled={comunasDisponibles.length === 0}>
                  <option value="">Seleccione comuna</option>
                  {comunasDisponibles.map((comuna) => (
                    <option key={comuna.id} value={comuna.id}>{comuna.nombre}</option>
                  ))}
                </select>
              </label>
              {errores.comunaId && <p style={{color: 'red', fontSize: '12px'}}>{errores.comunaId}</p>}
              
              <div className="modal-actions">
                <button type="button" className="button danger" onClick={handleCerrarModal}>
                  Cancelar
                </button>
                <button type="submit" className="button">Guardar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}