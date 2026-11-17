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
import AdminCategorias from './pages/admin/AdminCategorias.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Home />} />

          <Route path="/login" element={<Login />} />
          <Route path="/cadastro" element={<Cadastro />} />

          {/* Visualizar leilões é público; dar lance exige login (botão some e o back-end também barra) */}
          <Route path="/leiloes/gado" element={<Leiloes />} />
          <Route path="/leiloes/categoria/:categoriaId" element={<Leiloes />} />
          <Route path="/leiloes/:id" element={<LeilaoDetalhes />} />

          {/* Rotas protegidas: só acessíveis após login */}
          {/* Criar/editar leilão: qualquer usuário logado (COMPRADOR e VENDEDOR têm os mesmos direitos).
              A checagem de "é o dono" na edição fica dentro do NovoLeilao. */}
          <Route path="/leiloes/novo" element={<ProtectedRoute perfilExigido={["COMPRADOR", "VENDEDOR", "ADMIN"]}><NovoLeilao /></ProtectedRoute>} />
          <Route path="/leiloes/:id/editar" element={<ProtectedRoute perfilExigido={["COMPRADOR", "VENDEDOR", "ADMIN"]}><NovoLeilao /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute> {/* <Admin /> */} <div>Área administrativa</div> </ProtectedRoute>}/>
          <Route path="/recuperar-senha" element={<RecuperarSenha />} />
          <Route path="/alterar-senha" element={<AlterarSenha />} />
          <Route path="/trocar-senha" element={<ProtectedRoute><TrocarSenha /></ProtectedRoute>} />
          <Route path="/admin/categorias" element={<ProtectedRoute perfilExigido="ADMIN"><AdminCategorias/></ProtectedRoute>}/>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}