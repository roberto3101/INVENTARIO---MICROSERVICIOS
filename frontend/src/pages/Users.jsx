import { useState, useEffect } from 'react';
import Navbar from '../components/Layout/Navbar';
import Sidebar from '../components/Layout/Sidebar';
import userService from '../services/userService';
import styles from './Users.module.css';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    full_name: '',
    role_id: '',
    is_active: true,
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    loadUsers();
    loadRoles();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const response = await userService.getAll();
      setUsers(response.data?.users || []);
    } catch (error) {
      console.error('Error al cargar usuarios:', error);
      alert('Error al cargar usuarios');
    } finally {
      setLoading(false);
    }
  };

  const loadRoles = async () => {
    try {
      const response = await userService.getRoles();
      setRoles(response.data?.roles || []);
    } catch (error) {
      console.error('Error al cargar roles:', error);
    }
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setFormData({
      username: user.username,
      email: user.email,
      full_name: user.full_name,
      role_id: user.role_id,
      is_active: user.is_active,
    });
    setErrors({});
    setShowModal(true);
  };

  const handleDeactivate = async (id) => {
    if (!window.confirm('¿Estás seguro de desactivar este usuario?')) return;

    try {
      await userService.deactivate(id);
      alert('Usuario desactivado exitosamente');
      loadUsers();
    } catch (error) {
      console.error('Error al desactivar usuario:', error);
      alert(error.response?.data?.message || 'Error al desactivar usuario');
    }
  };

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({
      ...formData,
      [e.target.name]: value,
    });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: '' });
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.username.trim()) newErrors.username = 'El usuario es requerido';
    if (!formData.email.trim()) newErrors.email = 'El email es requerido';
    if (!formData.full_name.trim()) newErrors.full_name = 'El nombre completo es requerido';
    if (!formData.role_id) newErrors.role_id = 'El rol es requerido';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      await userService.update(editingUser.id, {
        ...formData,
        role_id: parseInt(formData.role_id),
      });
      alert('Usuario actualizado exitosamente');
      setShowModal(false);
      loadUsers();
    } catch (error) {
      console.error('Error al actualizar usuario:', error);
      alert(error.response?.data?.message || 'Error al actualizar usuario');
    }
  };

  const getRoleName = (roleId) => {
    const role = roles.find((r) => r.id === roleId);
    return role ? role.name : 'Desconocido';
  };

  return (
    <div className={styles.usersContainer}>
      <Navbar />
      <Sidebar />

      <main className={styles.mainContent}>
        <div className={styles.pageHeader}>
          <div>
            <h1>👥 Usuarios</h1>
            <p>Gestiona los usuarios del sistema</p>
          </div>
        </div>

        {loading ? (
          <div className={styles.loading}>Cargando usuarios...</div>
        ) : (
          <div className={styles.tableContainer}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Usuario</th>
                  <th>Email</th>
                  <th>Nombre Completo</th>
                  <th>Rol</th>
                  <th>Estado</th>
                  <th>Fecha Registro</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 ? (
                  <tr>
                    <td colSpan="7" className={styles.noData}>
                      No hay usuarios registrados
                    </td>
                  </tr>
                ) : (
                  users.map((user) => (
                    <tr key={user.id}>
                      <td className={styles.username}>{user.username}</td>
                      <td>{user.email}</td>
                      <td>{user.full_name}</td>
                      <td>
                        <span
                          className={
                            user.role_name === 'ADMINISTRADOR'
                              ? styles.roleAdmin
                              : styles.roleVendedor
                          }
                        >
                          {user.role_name}
                        </span>
                      </td>
                      <td>
                        <span
                          className={
                            user.is_active ? styles.statusActive : styles.statusInactive
                          }
                        >
                          {user.is_active ? '✅ Activo' : '❌ Inactivo'}
                        </span>
                      </td>
                      <td>{new Date(user.created_at).toLocaleDateString('es-PE')}</td>
                      <td className={styles.actions}>
                        <button
                          onClick={() => handleEdit(user)}
                          className={styles.editBtn}
                          title="Editar"
                        >
                          ✏️
                        </button>
                        {user.is_active && (
                          <button
                            onClick={() => handleDeactivate(user.id)}
                            className={styles.deactivateBtn}
                            title="Desactivar"
                          >
                            🚫
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Modal */}
        {showModal && (
          <div className={styles.modalOverlay} onClick={() => setShowModal(false)}>
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
              <div className={styles.modalHeader}>
                <h2>✏️ Editar Usuario</h2>
                <button onClick={() => setShowModal(false)} className={styles.closeBtn}>
                  ✕
                </button>
              </div>

              <form onSubmit={handleSubmit} className={styles.form}>
                <div className={styles.formGroup}>
                  <label htmlFor="username">Usuario *</label>
                  <input
                    type="text"
                    id="username"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    placeholder="usuario123"
                  />
                  {errors.username && <span className={styles.error}>{errors.username}</span>}
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="email">Email *</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="usuario@ejemplo.com"
                  />
                  {errors.email && <span className={styles.error}>{errors.email}</span>}
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="full_name">Nombre Completo *</label>
                  <input
                    type="text"
                    id="full_name"
                    name="full_name"
                    value={formData.full_name}
                    onChange={handleChange}
                    placeholder="Juan Pérez"
                  />
                  {errors.full_name && (
                    <span className={styles.error}>{errors.full_name}</span>
                  )}
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="role_id">Rol *</label>
                  <select
                    id="role_id"
                    name="role_id"
                    value={formData.role_id}
                    onChange={handleChange}
                  >
                    <option value="">Selecciona un rol</option>
                    {roles.map((role) => (
                      <option key={role.id} value={role.id}>
                        {role.name}
                      </option>
                    ))}
                  </select>
                  {errors.role_id && <span className={styles.error}>{errors.role_id}</span>}
                </div>

                <div className={styles.checkboxGroup}>
                  <label>
                    <input
                      type="checkbox"
                      name="is_active"
                      checked={formData.is_active}
                      onChange={handleChange}
                    />
                    <span>Usuario Activo</span>
                  </label>
                </div>

                <div className={styles.formActions}>
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className={styles.cancelBtn}
                  >
                    Cancelar
                  </button>
                  <button type="submit" className={styles.saveBtn}>
                    Guardar
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Users;