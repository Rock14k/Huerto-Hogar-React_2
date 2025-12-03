import React, { useState } from 'react';
import { Form, Button, Alert, Container, Row, Col, Card } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthAPI } from '../../context/AuthContextAPI';
import { FaGoogle, FaEye, FaEyeSlash } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';

const RegisterForm = () => {
    const [email, setEmail] = useState('');
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [rut, setRut] = useState('');
    const [street, setStreet] = useState('');
    const [region, setRegion] = useState('');
    const [comuna, setComuna] = useState('');
    const [country, setCountry] = useState('Chile');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [error, setError] = useState('');
    const [validated, setValidated] = useState(false);
    const [loading, setLoading] = useState(false);
    const { signup } = useAuthAPI();
    const navigate = useNavigate();
    const { t } = useTranslation();

    const geoData = {
        Chile: {
            regiones: {
                'Región Metropolitana': ['Santiago', 'Puente Alto', 'Maipú', 'Ñuñoa', 'Providencia'],
                'Valparaíso': ['Valparaíso', 'Viña del Mar', 'Quilpué', 'Villa Alemana'],
                'Biobío': ['Concepción', 'Talcahuano', 'Los Ángeles'],
                'Los Lagos': ['Puerto Montt', 'Osorno', 'Castro'],
                'Araucanía': ['Temuco', 'Padre Las Casas', 'Villarrica'],
            }
        }
    };

    const countries = Object.keys(geoData);
    const regions = country && geoData[country] ? Object.keys(geoData[country].regiones) : [];
    const comunas = (country && region && geoData[country]?.regiones[region]) ? geoData[country].regiones[region] : [];

    const handleCountryChange = (e) => {
        const val = e.target.value;
        setCountry(val);
        setRegion('');
        setComuna('');
    };

    const handleRegionChange = (e) => {
        const val = e.target.value;
        setRegion(val);
        setComuna('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        setValidated(true);
        if (!form.checkValidity()) {
            e.stopPropagation();
            return;
        }

        if (password !== confirmPassword) {
            return setError('Las contraseñas no coinciden');
        }

        if (password.length < 6) {
            return setError('La contraseña debe tener al menos 6 caracteres');
        }

        setError('');
        setLoading(true);

        try {
            const trimmedEmail = (email || '').trim();
            const trimmedFirst = (firstName || '').trim();
            const trimmedLast = (lastName || '').trim();
            const trimmedStreet = (street || '').trim();
            const fullName = `${trimmedFirst} ${trimmedLast}`.trim() || trimmedEmail.split('@')[0];
            
            // Preparar la dirección para el backend
            const addressData = trimmedStreet ? {
                street: trimmedStreet,
                city: comuna || '',
                region: region || '',
                country: country || 'Chile',
                postalCode: ''
            } : null;

            // Registrar usuario en el backend
            await signup(trimmedEmail, password, {
                name: fullName,
                phone: '',
                rut: rut.trim() || null,
                address: addressData
            });

            // Guardar información adicional en localStorage si es necesario
            const extra = {
                firstName: trimmedFirst,
                lastName: trimmedLast,
                rut,
                address: { street: trimmedStreet, region, comuna, country },
                email: trimmedEmail
            };
            localStorage.setItem('user_profile_extra', JSON.stringify(extra));
            
            alert('Registro exitoso. Bienvenido a Huerto Hogar!');
            navigate('/iniciar-sesion');
        } catch (error) {
            console.error('Signup error:', error);
            const errorMessage = error.message || 'Error al registrarse';
            
            // El mensaje ya viene formateado del contexto, solo lo mostramos
            setError(errorMessage);
        }

        setLoading(false);
    };

    const handleGoogleSignUp = async () => {
        setError('Registro con Google aún no está disponible. Por favor, usa el formulario de registro.');
        // TODO: Implementar OAuth2 con Google en el backend
    };

    return (
        <Container className="py-5">
            <Row className="justify-content-center">
                <Col md={8} lg={6}>
                    <Card className="shadow-sm">
                        <Card.Body className="p-4 auth-register">
                            <h2 className="text-center mb-3">{t('auth.register_title', 'Crear Cuenta')}</h2>
                            <p className="text-muted">Únete a nuestra comunidad</p>
                        </Card.Body>

                        {error && <Alert variant="danger">{error}</Alert>}
                        <p className="small text-muted">Los campos marcados con <span className="text-danger">*</span> son obligatorios.</p>

                        <Form noValidate validated={validated} onSubmit={handleSubmit}>
                            <Row>
                                <Col md={6}>
                                    <Form.Floating className="mb-3" controlId="formFirstName">
                                        <Form.Control
                                            id="registerFirstName"
                                            type="text"
                                            placeholder={t('labels.first_name')}
                                            value={firstName}
                                            onChange={(e) => setFirstName(e.target.value)}
                                            required
                                        />
                                        <label htmlFor="registerFirstName">{t('labels.first_name', 'Nombre')} <span className="text-danger">*</span></label>
                                        <Form.Control.Feedback type="invalid">Por favor ingresa tu nombre.</Form.Control.Feedback>
                                    </Form.Floating>
                                </Col>
                                <Col md={6}>
                                    <Form.Floating className="mb-3" controlId="formLastName">
                                        <Form.Control
                                            id="registerLastName"
                                            type="text"
                                            placeholder={t('labels.last_name')}
                                            value={lastName}
                                            onChange={(e) => setLastName(e.target.value)}
                                            required
                                        />
                                        <label htmlFor="registerLastName">{t('labels.last_name', 'Apellido')} <span className="text-danger">*</span></label>
                                        <Form.Control.Feedback type="invalid">Por favor ingresa tu apellido.</Form.Control.Feedback>
                                    </Form.Floating>
                                </Col>
                            </Row>

                            <Form.Floating className="mb-3" controlId="formRut">
                                <Form.Control
                                    id="registerRut"
                                    type="text"
                                    placeholder={t('labels.rut')}
                                    value={rut}
                                    onChange={(e) => setRut(e.target.value)}
                                />
                                <label htmlFor="registerRut">{t('labels.rut', 'RUT')}</label>
                            </Form.Floating>

                            <Form.Floating className="mb-3" controlId="formBasicEmail">
                                <Form.Control
                                    id="registerEmail"
                                    type="email"
                                    placeholder={t('labels.email_placeholder')}
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                                <label htmlFor="registerEmail">{t('labels.email', 'Correo electrónico')} <span className="text-danger">*</span></label>
                                <Form.Control.Feedback type="invalid">Ingresa un correo válido (ej: usuario@dominio.com).</Form.Control.Feedback>
                            </Form.Floating>

                            <Form.Floating className="mb-3" controlId="formStreet">
                                <Form.Control
                                    id="registerStreet"
                                    type="text"
                                    placeholder={t('labels.street')}
                                    value={street}
                                    onChange={(e) => setStreet(e.target.value)}
                                    required
                                />
                                <label htmlFor="registerStreet">{t('labels.street', 'Dirección (calle y número)')}</label>
                                <Form.Control.Feedback type="invalid">Ingresa tu calle y número.</Form.Control.Feedback>
                            </Form.Floating>
                            <Row>
                                <Col md={6}>
                                    <Form.Group className="mb-3" controlId="formRegion">
                                        <Form.Select value={country} onChange={handleCountryChange} className="mb-2">
                                            {countries.map((c) => (
                                                <option key={c} value={c}>{c}</option>
                                            ))}
                                            <option value="Otro">Otro</option>
                                        </Form.Select>
                                        <Form.Select
                                            value={region}
                                            onChange={handleRegionChange}
                                            disabled={!countries.includes(country)}
                                            required
                                        >
                                            <option value="">Selecciona región</option>
                                            {regions.map((r) => (
                                                <option key={r} value={r}>{r}</option>
                                            ))}
                                        </Form.Select>
                                        <Form.Control.Feedback type="invalid">Selecciona una región.</Form.Control.Feedback>
                                    </Form.Group>
                                </Col>
                                <Col md={6}>
                                    <Form.Group className="mb-3" controlId="formComuna">
                                        <Form.Select
                                            value={comuna}
                                            onChange={(e) => setComuna(e.target.value)}
                                            disabled={!region}
                                            required
                                        >
                                            <option value="">Selecciona comuna</option>
                                            {comunas.map((co) => (
                                                <option key={co} value={co}>{co}</option>
                                            ))}
                                        </Form.Select>
                                        <Form.Control.Feedback type="invalid">Selecciona una comuna.</Form.Control.Feedback>
                                    </Form.Group>
                                </Col>
                            </Row>

                            <div className="mb-3 position-relative">
                                <Form.Floating controlId="formBasicPassword">
                                    <Form.Control
                                        id="registerPassword"
                                        type={showPassword ? 'text' : 'password'}
                                        placeholder={t('labels.password_placeholder')}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                    />
                                    <label htmlFor="registerPassword">{t('labels.password', 'Contraseña')} <span className="text-danger">*</span></label>
                                </Form.Floating>
                                <Button
                                    type="button"
                                    variant="outline-secondary"
                                    className="toggle-pass"
                                    onClick={() => setShowPassword(s => !s)}
                                    aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                                >
                                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                                </Button>
                                <Form.Text className="text-muted d-block mt-1">Mínimo 6 caracteres</Form.Text>
                            </div>

                            <div className="mb-4 position-relative">
                                <Form.Floating controlId="formBasicConfirmPassword">
                                    <Form.Control
                                        id="registerConfirmPassword"
                                        type={showConfirmPassword ? 'text' : 'password'}
                                        placeholder={t('labels.password_placeholder')}
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        required
                                    />
                                    <label htmlFor="registerConfirmPassword">{t('labels.confirm_password', 'Confirmar Contraseña')} <span className="text-danger">*</span></label>
                                </Form.Floating>
                                <Button
                                    type="button"
                                    variant="outline-secondary"
                                    className="toggle-pass"
                                    onClick={() => setShowConfirmPassword(s => !s)}
                                    aria-label={showConfirmPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                                >
                                    {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                                </Button>
                                <Form.Control.Feedback type="invalid">Confirma tu contraseña.</Form.Control.Feedback>
                            </div>

                            <Button
                                variant="success"
                                type="submit"
                                className="w-100 mt-2"
                                disabled={loading}
                            >
                                {loading ? 'Registrando...' : t('buttons.sign_up', 'Registrarse')}
                            </Button>

                            <div className="position-relative text-center my-4">
                                <div className="border-bottom"></div>
                                <span className="bg-white px-2 text-muted" style={{position: 'relative', top: '-12px'}}>O</span>
                            </div>

                            <Button
                                variant="outline-danger"
                                className="w-100 mb-3 d-flex align-items-center justify-content-center"
                                onClick={handleGoogleSignUp}
                                disabled={loading}
                            >
                                <FaGoogle className="me-2" /> {t('buttons.sign_up_with_google', 'Continuar con Google')}
                            </Button>

                            <div className="text-center mt-3">
                                <small>{t('auth.have_account', '¿Ya tienes cuenta?')} <Link to="/iniciar-sesion">{t('buttons.sign_in', 'Inicia sesión')}</Link></small>
                            </div>
                        </Form>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default RegisterForm;