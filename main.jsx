import { createRoot } from 'react-dom/client';
import './assets/css/base.css';
import App from './App.jsx';
import './assets/css/responsive.css';
import { limpiarDireccionAnterior } from './assets/js/compartido/rutas.js';
import { refrescarSesion } from './assets/js/compartido/sesion.js';

limpiarDireccionAnterior();
// HU1: al abrir la app, si hay sesión guardada se valida el token con el backend
// (si venció o la cuenta fue bloqueada, apiFetch la cierra).
refrescarSesion().catch(() => {});

createRoot(document.getElementById('root')).render(<App />);
