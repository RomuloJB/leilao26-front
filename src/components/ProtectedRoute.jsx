import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, perfilExigido }) {
  const { autenticado, carregando, temPerfil } = useAuth();
  const location = useLocation();

  if (carregando) {
    return <div className="protected-route-loading">Carregando...</div>;
  }

  if (!autenticado) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (perfilExigido) {
    const perfisPermitidos = Array.isArray(perfilExigido) ? perfilExigido : [perfilExigido];
    if (!perfisPermitidos.some(temPerfil)) {
      return <Navigate to="/" replace />;
    }
  }

  return children;
}
