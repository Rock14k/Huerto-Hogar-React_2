import React, { createContext, useContext, useEffect, useState } from 'react';
import { authAPI } from '../services/api';

const AuthContextAPI = createContext();

export const useAuthAPI = () => {
  return useContext(AuthContextAPI);
};

export const AuthAPIProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Verificamos si el usuario está logueado al montar
  useEffect(() => {
    const token = localStorage.getItem('jwt_token');
    const savedUser = localStorage.getItem('user');
    
    if (token && savedUser) {
      try {
        const user = JSON.parse(savedUser);
        setCurrentUser(user);
      } catch (e) {
        console.error('Error parsing saved user:', e);
        localStorage.removeItem('jwt_token');
        localStorage.removeItem('user');
      }
    }
    
    setLoading(false);
  }, []);

  const signup = async (email, password, userData = {}) => {
    try {
      const response = await authAPI.register({
        email,
        password,
        name: userData.name || email.split('@')[0],
        phone: userData.phone,
        rut: userData.rut,
        address: userData.address
      });

      const { token, ...user } = response.data;
      
      // Save token and user data
      localStorage.setItem('jwt_token', token);
      localStorage.setItem('user', JSON.stringify(user));
      
      // Determinamos el rol desde el array de roles
      const role = user.roles?.includes('ROLE_ADMIN') ? 'admin' : 'user';
      const userWithRole = { ...user, role };
      
      setCurrentUser(userWithRole);
      setError('');
      
      return { user: userWithRole };
    } catch (err) {
      console.error('Signup error details:', err);
      let errorMessage = 'Error al registrar';
      
      if (err.message === 'Network Error' || err.code === 'ECONNABORTED') {
        errorMessage = 'No se pudo conectar con el servidor. Verifica que el backend esté corriendo en http://localhost:8080';
      } else if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  };

  const login = async (email, password) => {
    try {
      const response = await authAPI.login({ email, password });
      
      const { token, ...user } = response.data;
      
      // Cargamos datos completos del perfil
      try {
        const profileResponse = await authAPI.getCurrentUser();
        const fullUserData = profileResponse.data;
        
        // Combinamos datos del login con datos completos del perfil
        const completeUser = {
          ...user,
          ...fullUserData,
          role: user.roles?.includes('ROLE_ADMIN') ? 'admin' : 'user',
          uid: user.id
        };
        
        // Guardamos token y datos del usuario
        localStorage.setItem('jwt_token', token);
        localStorage.setItem('user', JSON.stringify(completeUser));
        
        setCurrentUser(completeUser);
        setError('');
        
        return { user: completeUser };
      } catch (profileErr) {
        console.warn('No se pudieron cargar los datos completos del perfil:', profileErr);
        // Si falla, usamos solo los datos del login
        const role = user.roles?.includes('ROLE_ADMIN') ? 'admin' : 'user';
        const userWithRole = { ...user, role, uid: user.id };
        
        localStorage.setItem('jwt_token', token);
        localStorage.setItem('user', JSON.stringify(userWithRole));
        
        setCurrentUser(userWithRole);
        setError('');
        
        return { user: userWithRole };
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Error al iniciar sesión';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  };

  const logout = () => {
    localStorage.removeItem('jwt_token');
    localStorage.removeItem('user');
    setCurrentUser(null);
    setError('');
  };

  // Not implemented with backend yet (would need Google OAuth2)
  const loginWithGoogle = async () => {
    throw new Error('Google login not implemented with backend yet');
  };

  // Admin functions placeholders - would need to implement with backend API
  const getAllUsers = () => {
    // This would call usersAPI.getAll()
    return [];
  };

  const updateUser = (userId, updates) => {
    // This would call usersAPI.update(userId, updates)
    if (currentUser && currentUser.id === userId) {
      const updatedUser = { ...currentUser, ...updates };
      setCurrentUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      return updatedUser;
    }
  };

  const deleteUser = (userId) => {
    // This would call usersAPI.delete(userId)
    if (currentUser.id === userId) {
      throw new Error('No puedes eliminar tu propio usuario');
    }
    return true;
  };

  const ROLES = {
    ADMIN: 'admin',
    USER: 'user'
  };

  const value = {
    currentUser,
    login,
    signup,
    logout,
    loginWithGoogle,
    error,
    setError,
    // Admin functions
    getAllUsers,
    updateUser,
    deleteUser,
    ROLES
  };

  return (
    <AuthContextAPI.Provider value={value}>
      {!loading && children}
    </AuthContextAPI.Provider>
  );
};

