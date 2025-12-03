import React, { useState, useEffect, useRef } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Tab, Tabs, InputGroup, ListGroup, Badge, Spinner } from 'react-bootstrap';
import { useAuthAPI } from '../context/AuthContextAPI';
import { authAPI, ordersAPI } from '../services/api';
import { FaUser, FaLock, FaHistory, FaMapMarkerAlt, FaPhone, FaEnvelope, FaEye, FaEyeSlash, FaCamera } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

const Profile = () => {
  const { currentUser, logout } = useAuthAPI();
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const { t } = useTranslation();
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState('');
  const fileInputRef = useRef(null);
  const [avatarSize, setAvatarSize] = useState(140); // px
  
  // Estado para las órdenes
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  
  // Datos del perfil
  const [profileData, setProfileData] = useState({
    displayName: '',
    email: '',
    phone: '',
    address: ''
  });
  
  // Datos para cambiar contraseña
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showPwd, setShowPwd] = useState({ current: false, new: false, confirm: false });

  // Cargamos datos del perfil al montar el componente
  useEffect(() => {
    const loadProfile = async () => {
      if (!currentUser) return;
      
      try {
        // Cargamos datos completos del perfil desde el backend
        const response = await authAPI.getCurrentUser();
        const userData = response.data;
        
        setProfileData({
          displayName: userData.displayName || userData.name || '',
          email: userData.email || '',
          phone: userData.phone || '',
          address: userData.address ? 
            `${userData.address.street || ''}, ${userData.address.city || ''}, ${userData.address.region || ''}`.trim().replace(/^,\s*|,\s*$/g, '') : 
            ''
        });
        
        setAvatarPreview(userData.photoURL || '');
      } catch (err) {
        console.error('Error al cargar perfil:', err);
        // Si falla, usamos datos del currentUser
      setProfileData({
          displayName: currentUser.displayName || currentUser.name || '',
        email: currentUser.email || '',
          phone: currentUser.phone || '',
          address: currentUser.address ? 
            (typeof currentUser.address === 'string' ? currentUser.address : 
             `${currentUser.address.street || ''}, ${currentUser.address.city || ''}`) : 
            ''
      });
      const lsAvatar = (typeof window !== 'undefined' && localStorage.getItem('profilePicUrl')) || '';
      setAvatarPreview(currentUser.photoURL || lsAvatar);
    }
    };
    
    loadProfile();
  }, [currentUser]);

  // Responsivo: ajustamos tamaño del avatar según el viewport
  useEffect(() => {
    const updateSize = () => {
      if (typeof window === 'undefined') return;
      const w = window.innerWidth;
      // xs/sm: 110px, md+: 140px
      setAvatarSize(w < 576 ? 110 : 140);
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  // Cargamos órdenes cuando se monta el componente o cambia el usuario
  useEffect(() => {
    const loadOrders = async () => {
      if (!currentUser) return;
      
      setOrdersLoading(true);
      try {
        const response = await ordersAPI.getMyOrders();
        const ordersData = response.data || [];
        // Ordenamos por fecha más recientes primero y filtramos solo las pendientes o procesando
        const pendingOrders = ordersData
          .filter(order => order.status === 'PENDIENTE' || order.status === 'PROCESANDO')
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setOrders(pendingOrders);
      } catch (err) {
        console.error('Error al cargar órdenes:', err);
        setOrders([]);
      } finally {
        setOrdersLoading(false);
      }
    };
    
    loadOrders();
  }, [currentUser]);

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfileData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const onAvatarChange = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setAvatarFile(f);
    setAvatarPreview(URL.createObjectURL(f));
    // TODO: Implementar subida de avatar al backend
    setMessage('Funcionalidad de subida de avatar pendiente de implementar con el backend');
  };

  const uploadAvatar = async () => {
    if (!currentUser || !avatarFile) return;
    setAvatarUploading(true);
    try {
      // TODO: Implementamos subida de avatar al backend
      // const formData = new FormData();
      // formData.append('avatar', avatarFile);
      // await usersAPI.updateAvatar(currentUser.id, formData);
      setMessage('Funcionalidad de subida de avatar pendiente de implementar con el backend');
    } catch (e) {
      console.error('Avatar upload error:', e);
      setError('Error al subir avatar');
    }
    setAvatarUploading(false);
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      // Parseamos la dirección si es un string
      let addressDTO = null;
      if (profileData.address) {
        const addressParts = profileData.address.split(',').map(s => s.trim());
        addressDTO = {
          street: addressParts[0] || '',
          city: addressParts[1] || '',
          region: addressParts[2] || '',
          country: 'Chile',
          postalCode: ''
        };
      }
      
      const updateData = {
        name: profileData.displayName,
        email: profileData.email,
        phone: profileData.phone,
        displayName: profileData.displayName,
        photoURL: avatarPreview,
        address: addressDTO
      };
      
      const response = await authAPI.updateProfile(updateData);
      const updatedUser = response.data;
      
      // Actualizamos el currentUser en el contexto
      const updatedCurrentUser = {
        ...currentUser,
        name: updatedUser.name,
        email: updatedUser.email,
        phone: updatedUser.phone,
        displayName: updatedUser.displayName,
        photoURL: updatedUser.photoURL,
        address: updatedUser.address
      };
      
      // Actualizamos localStorage
      localStorage.setItem('user', JSON.stringify(updatedCurrentUser));

      setMessage('Perfil actualizado correctamente');
      
      // Recargamos la página después de un breve delay para reflejar los cambios
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    } catch (error) {
      console.error('Error al actualizar el perfil:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Error al actualizar el perfil';
      setError(errorMessage);
    }

    setLoading(false);
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      return setError('Las contraseñas no coinciden');
    }
    
    if (passwordData.newPassword.length < 6) {
      return setError('La contraseña debe tener al menos 6 caracteres');
    }
    
    setError('');
    setMessage('');
    setLoading(true);

    try {
      await authAPI.changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      });
      
      setMessage('Contraseña actualizada correctamente');
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    } catch (error) {
      console.error('Error al actualizar la contraseña:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Error al actualizar la contraseña';
      setError(errorMessage);
    }

    setLoading(false);
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
      setError('Error al cerrar sesión');
    }
  };

  return (
    <Container className="py-5">
      <Row className="justify-content-center">
        <Col lg={10}>
          <h1 className="mb-4">
            <span className="text-primary">{t('profile.title_prefix', 'Mi')}</span>
            <span className="text-danger"> {t('profile.title_suffix', 'Cuenta')}</span>
          </h1>
          
          {error && <Alert variant="danger">{error}</Alert>}
          {message && <Alert variant="success">{message}</Alert>}
          
          <Tabs defaultActiveKey="profile" id="profile-tabs" className="mb-4">
            <Tab eventKey="profile" title={t('profile.tab_profile', 'Perfil')}>
              <Card className="shadow-sm mt-4">
                <Card.Body>
                  {/* Avatar responsive centrado y sobresaliendo la mitad sobre la línea superior */}
                  <div className="position-relative mb-4" style={{ paddingTop: avatarSize / 2 }}>
                    <div className="position-absolute" style={{ top: -(avatarSize / 2), left: '50%', transform: 'translateX(-50%)' }}>
                      <div className="position-relative d-inline-block" style={{ width: avatarSize, height: avatarSize }}>
                        <div
                          style={{ width: '100%', height: '100%', borderRadius: '50%', border: '3px solid #3CB815', overflow: 'hidden', backgroundColor: avatarPreview ? '#fff' : '#6c757d' }}
                          onClick={() => fileInputRef.current && fileInputRef.current.click()}
                          role="button"
                          aria-label={t('profile.upload_photo', 'Subir foto')}
                        >
                          {avatarPreview ? (
                            <img
                              src={avatarPreview}
                              alt="avatar"
                              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                            />
                          ) : (
                            <div
                              style={{
                                width: '100%',
                                height: '100%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: '#ffffff',
                                fontWeight: 600,
                                textTransform: 'lowercase'
                              }}
                            >
                              {t('profile.avatar_text', 'avatar')}
                            </div>
                          )}
                        </div>
                        <Button
                          type="button"
                          className="position-absolute d-flex align-items-center justify-content-center p-0"
                          style={{ bottom: 2, right: avatarSize < 140 ? 8 : 10, width: avatarSize < 140 ? 24 : 28, height: avatarSize < 140 ? 24 : 28, borderRadius: '50%', border: '2px solid #fff', boxShadow: '0 2px 6px rgba(0,0,0,0.25)', zIndex: 5 }}
                          variant="success"
                          onClick={() => fileInputRef.current && fileInputRef.current.click()}
                          aria-label={t('profile.upload_photo', 'Subir foto')}
                        >
                          <FaCamera size={avatarSize < 140 ? 11 : 12} />
                        </Button>
                      </div>
                    </div>
                    <input ref={fileInputRef} type="file" accept="image/*" onChange={onAvatarChange} className="d-none" />
                  </div>
                  <Form onSubmit={handleProfileSubmit}>
                    <Row>
                      <Col md={6} className="mb-3">
                        <Form.Floating controlId="formName">
                          <Form.Control 
                            type="text" 
                            name="displayName"
                            value={profileData.displayName}
                            onChange={handleProfileChange}
                            placeholder={t('labels.name', 'Nombre completo')}
                            required 
                          />
                          <label htmlFor="formName"><FaUser className="me-2" /> {t('labels.name', 'Nombre completo')}</label>
                        </Form.Floating>
                      </Col>
                      <Col md={6} className="mb-3">
                        <Form.Floating controlId="formEmail">
                          <Form.Control 
                            type="email" 
                            name="email"
                            value={profileData.email}
                            onChange={handleProfileChange}
                            placeholder={t('labels.email', 'Correo electrónico')}
                            required 
                          />
                          <label htmlFor="formEmail"><FaEnvelope className="me-2" /> {t('labels.email', 'Correo electrónico')}</label>
                        </Form.Floating>
                      </Col>
                      <Col md={6} className="mb-3">
                        <Form.Floating controlId="formPhone">
                          <Form.Control 
                            type="tel" 
                            name="phone"
                            value={profileData.phone}
                            onChange={handleProfileChange}
                            placeholder={t('labels.phone', 'Teléfono')}
                          />
                          <label htmlFor="formPhone"><FaPhone className="me-2" /> {t('labels.phone', 'Teléfono')}</label>
                        </Form.Floating>
                      </Col>
                      <Col md={6} className="mb-3">
                        <Form.Floating controlId="formAddress">
                          <Form.Control 
                            type="text" 
                            name="address"
                            value={profileData.address}
                            onChange={handleProfileChange}
                            placeholder={t('labels.address', 'Dirección')}
                          />
                          <label htmlFor="formAddress"><FaMapMarkerAlt className="me-2" /> {t('labels.address', 'Dirección')}</label>
                        </Form.Floating>
                      </Col>
                      <Col xs={12} className="mt-3">
                        <Button variant="success" type="submit" disabled={loading}>
                          {loading ? t('common.loading', 'Cargando...') : t('profile.save_changes', 'Guardar Cambios')}
                        </Button>
                      </Col>
                    </Row>
                  </Form>
                </Card.Body>
              </Card>
            </Tab>
            
            <Tab eventKey="password" title={t('profile.tab_security', 'Seguridad')}>
              <Card className="shadow-sm mt-4">
                <Card.Body>
                  <Form onSubmit={handlePasswordSubmit}>
                    <Row>
                      <Col md={12} className="mb-3">
                        <Form.Group controlId="formCurrentPassword">
                          <Form.Label><FaLock className="me-2" /> {t('profile.current_password', 'Contraseña actual')}</Form.Label>
                          <InputGroup>
                            <Form.Control 
                              type={showPwd.current ? 'text' : 'password'} 
                              name="currentPassword"
                              value={passwordData.currentPassword}
                              onChange={handlePasswordChange}
                              required 
                            />
                            <Button 
                              variant="outline-secondary" 
                              onClick={() => setShowPwd(p => ({ ...p, current: !p.current }))}
                              aria-label={showPwd.current ? t('auth.hide_password', 'Ocultar contraseña') : t('auth.show_password', 'Mostrar contraseña')}
                            >
                              {showPwd.current ? <FaEyeSlash /> : <FaEye />}
                            </Button>
                          </InputGroup>
                        </Form.Group>
                      </Col>
                      <Col md={6} className="mb-3">
                        <Form.Group controlId="formNewPassword">
                          <Form.Label>{t('profile.new_password', 'Nueva contraseña')}</Form.Label>
                          <InputGroup>
                            <Form.Control 
                              type={showPwd.new ? 'text' : 'password'} 
                              name="newPassword"
                              value={passwordData.newPassword}
                              onChange={handlePasswordChange}
                              required 
                            />
                            <Button 
                              variant="outline-secondary" 
                              onClick={() => setShowPwd(p => ({ ...p, new: !p.new }))}
                              aria-label={showPwd.new ? t('auth.hide_password', 'Ocultar contraseña') : t('auth.show_password', 'Mostrar contraseña')}
                            >
                              {showPwd.new ? <FaEyeSlash /> : <FaEye />}
                            </Button>
                          </InputGroup>
                        </Form.Group>
                      </Col>
                      <Col md={6} className="mb-3">
                        <Form.Group controlId="formConfirmPassword">
                          <Form.Label>{t('profile.confirm_new_password', 'Confirmar nueva contraseña')}</Form.Label>
                          <InputGroup>
                            <Form.Control 
                              type={showPwd.confirm ? 'text' : 'password'} 
                              name="confirmPassword"
                              value={passwordData.confirmPassword}
                              onChange={handlePasswordChange}
                              required 
                            />
                            <Button 
                              variant="outline-secondary" 
                              onClick={() => setShowPwd(p => ({ ...p, confirm: !p.confirm }))}
                              aria-label={showPwd.confirm ? t('auth.hide_password', 'Ocultar contraseña') : t('auth.show_password', 'Mostrar contraseña')}
                            >
                              {showPwd.confirm ? <FaEyeSlash /> : <FaEye />}
                            </Button>
                          </InputGroup>
                        </Form.Group>
                      </Col>
                      <Col xs={12} className="mt-3">
                        <Button variant="success" type="submit" disabled={loading}>
                          {loading ? t('common.loading', 'Cargando...') : t('profile.update_password', 'Actualizar Contraseña')}
                        </Button>
                      </Col>
                    </Row>
                  </Form>
                </Card.Body>
              </Card>
            </Tab>
            
            <Tab eventKey="orders" title={t('profile.tab_orders', 'Mis Pedidos')}>
              <Card className="shadow-sm mt-4">
                <Card.Body>
                  <div className="d-flex justify-content-between align-items-center mb-4">
                    <h4 className="mb-0">{t('profile.my_orders', 'Mis Pedidos Pendientes')}</h4>
                    <Button as={Link} to="/historial-compras" variant="outline-success">
                      {t('profile.view_all_orders', 'Ver Historial Completo')}
                    </Button>
                  </div>
                  
                  {ordersLoading ? (
                    <div className="text-center py-5">
                      <Spinner animation="border" variant="primary" />
                      <p className="mt-3 text-muted">{t('common.loading', 'Cargando...')}</p>
                    </div>
                  ) : orders.length === 0 ? (
                    <div className="text-center py-5">
                      <FaHistory size={48} className="text-muted mb-3" />
                      <h5 className="mb-2">{t('profile.no_pending_orders', 'No tienes pedidos pendientes')}</h5>
                      <p className="text-muted mb-4">{t('profile.no_orders_hint', 'Tus pedidos pendientes aparecerán aquí.')}</p>
                      <Button as={Link} to="/productos" variant="primary">
                        {t('profile.go_shopping', 'Ir a Comprar')}
                      </Button>
                    </div>
                  ) : (
                    <ListGroup variant="flush">
                      {orders.map((order) => (
                        <ListGroup.Item key={order.id} className="d-flex justify-content-between align-items-center py-3 border-bottom">
                          <div className="flex-grow-1">
                            <div className="d-flex align-items-center gap-3 mb-2">
                              <h6 className="mb-0">Orden #{order.id}</h6>
                              <Badge bg={
                                order.status === 'PENDIENTE' ? 'warning' : 
                                order.status === 'PROCESANDO' ? 'info' : 
                                'secondary'
                              }>
                                {order.status}
                              </Badge>
                            </div>
                            <div className="text-muted small">
                              <div>{new Date(order.createdAt).toLocaleString('es-CL')}</div>
                              <div>{order.items?.length || 0} {order.items?.length === 1 ? 'artículo' : 'artículos'}</div>
                            </div>
                          </div>
                          <div className="text-end">
                            <div className="fw-bold mb-2">${Number(order.total || 0).toLocaleString()}</div>
                            <Button 
                              as={Link} 
                              to="/historial-compras" 
                              variant="outline-primary" 
                              size="sm"
                            >
                              {t('profile.view_details', 'Ver Detalles')}
                            </Button>
                          </div>
                        </ListGroup.Item>
                      ))}
                    </ListGroup>
                  )}
                </Card.Body>
              </Card>
            </Tab>
          </Tabs>

          {/* Botón de logout alineado a la derecha, fuera de la tarjeta */}
          <div className="text-end pt-3">
            <Button variant="outline-danger" onClick={handleLogout}>
              {t('profile.logout', 'Cerrar Sesión')}
            </Button>
          </div>
        </Col>
      </Row>
    </Container>
  );
};

export default Profile;
