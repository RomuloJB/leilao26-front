import './App.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider} from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/login/Login.jsx';
import Cadastro from './pages/cadastro/Cadastro.jsx';
import Home from './pages/home/Home.jsx';
import Leiloes from './pages/leiloes/Leiloes.jsx';
import NovoLeilao from "./components/leilao/NovoLeilao";
import LeilaoDetalhes from './pages/leiloes/LeilaoDetalhes.jsx';
import RecuperarSenha from './pages/senha/RecuperarSenha';
import AlterarSenha from './pages/senha/AlterarSenha';
import TrocarSenha from './pages/senha/TrocarSenha';
import AdminPainel from './pages/admin/AdminPainel.jsx';
import AdminPessoas from './pages/admin/AdminPessoas.jsx';
import AdminPessoaNova from './pages/admin/AdminPessoaNova.jsx';
import AdminPessoaDetalhe from './pages/admin/AdminPessoaDetalhe.jsx';
import AdminPerfis from './pages/admin/AdminPerfis.jsx';
import AdminCategorias from './pages/admin/AdminCategorias.jsx';

const somenteAdmin = (pagina) => <ProtectedRoute perfilExigido="ADMIN">{pagina}</ProtectedRoute>;

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Home />} />

          <Route path="/login" element={<Login />} />
          <Route path="/cadastro" element={<Cadastro />} />

          <Route path="/leiloes/gado" element={<Leiloes />} />
          <Route path="/leiloes/categoria/:categoriaId" element={<Leiloes />} />
          <Route path="/leiloes/:id" element={<LeilaoDetalhes />} />

          <Route path="/leiloes/novo" element={<ProtectedRoute perfilExigido={["COMPRADOR", "VENDEDOR", "ADMIN"]}><NovoLeilao /></ProtectedRoute>} />
          <Route path="/leiloes/:id/editar" element={<ProtectedRoute perfilExigido={["COMPRADOR", "VENDEDOR", "ADMIN"]}><NovoLeilao /></ProtectedRoute>} />
          <Route path="/recuperar-senha" element={<RecuperarSenha />} />
          <Route path="/alterar-senha" element={<AlterarSenha />} />
          <Route path="/trocar-senha" element={<ProtectedRoute><TrocarSenha /></ProtectedRoute>} />

          <Route path="/admin" element={somenteAdmin(<AdminPainel />)} />
          <Route path="/admin/pessoas" element={somenteAdmin(<AdminPessoas />)} />
          <Route path="/admin/pessoas/nova" element={somenteAdmin(<AdminPessoaNova />)} />
          <Route path="/admin/pessoas/:id" element={somenteAdmin(<AdminPessoaDetalhe />)} />
          <Route path="/admin/perfis" element={somenteAdmin(<AdminPerfis />)} />
          <Route path="/admin/categorias" element={somenteAdmin(<AdminCategorias />)} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
