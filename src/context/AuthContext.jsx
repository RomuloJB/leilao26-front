import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  login as loginService,
  cadastrar as cadastrarService,
  buscarUsuarioLogado,
} from '../services/authService';

const AuthContext = createContext(null);

function tokenExpirado(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    if (!payload.exp) return false;
    return Date.now() >= payload.exp * 1000;
  } catch {
    return true;
  }
}

function leilaoAceitaLances(leilao) {
  if (leilao.status !== 'ABERTO') return false;
  const agora = new Date();
  if (leilao.dataHoraInicio && new Date(leilao.dataHoraInicio) > agora) return false;
  if (leilao.dataHoraFim && new Date(leilao.dataHoraFim) <= agora) return false;
  return true;
}

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);

    useEffect(() => {
    const token = localStorage.getItem('token');
    const usuarioSalvo = localStorage.getItem('usuario');

    if (token && usuarioSalvo) {
      if (tokenExpirado(token)) {
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');
      } else {
        setUsuario(JSON.parse(usuarioSalvo));
      }
    }

    setCarregando(false);
  }, []);

    useEffect(() => {
    const intervalo = setInterval(() => {
      const token = localStorage.getItem('token');
      if (token && tokenExpirado(token)) {
        logout();
      }
    }, 60 * 1000);

    return () => clearInterval(intervalo);
  }, []);

  function salvarSessao(dados) {
    const usuarioLogado = { id: dados.id, username: dados.username, roles: dados.roles || [] };
    localStorage.setItem('token', dados.token);
    localStorage.setItem('usuario', JSON.stringify(usuarioLogado));
    setUsuario(usuarioLogado);
  }

  async function login(username, senha) {
    const dados = await loginService(username, senha);
    salvarSessao(dados);
  }

  async function cadastrar(dadosCadastro) {
    const dados = await cadastrarService(dadosCadastro);
    salvarSessao(dados);
  }

  async function recarregarPerfis() {
    const dados = await buscarUsuarioLogado();
    const usuarioLogado = { id: dados.id, username: dados.username, roles: dados.roles || [] };
    localStorage.setItem('usuario', JSON.stringify(usuarioLogado));
    setUsuario(usuarioLogado);
  }

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    setUsuario(null);
  }

  const temPerfil = useCallback(
    (tipoPerfil) => usuario?.roles?.includes(tipoPerfil) ?? false,
    [usuario]
  );

  const isAdmin = temPerfil('ADMIN');
  const isVendedor = temPerfil('VENDEDOR');
  const isComprador = temPerfil('COMPRADOR');

  const podeComprarEVender = isComprador || isVendedor;

  const podeCriarLeilao = isAdmin || podeComprarEVender;

  const podeGerenciarLeilao = useCallback(
    (leilao) => {
      if (!usuario || !leilao) return false;
      if (isAdmin) return true;
      return leilao.vendedorId === usuario.id;
    },
    [usuario, isAdmin]
  );

  const podeExcluirLeilao = useCallback(
    (leilao) => {
      if (!podeGerenciarLeilao(leilao)) return false;
      return leilao.status === 'ENCERRADO' || leilao.status === 'CANCELADO';
    },
    [podeGerenciarLeilao]
  );

  const podeDarLance = useCallback(
    (leilao) => {
      if (!usuario || !leilao || !podeComprarEVender) return false;
      if (leilao.vendedorId === usuario.id) return false;
      return leilaoAceitaLances(leilao);
    },
    [usuario, podeComprarEVender]
  );

  const precisaEntrarParaDarLance = useCallback(
    (leilao) => !usuario && !!leilao && leilaoAceitaLances(leilao),
    [usuario]
  );

  const value = {
    usuario,
    autenticado: !!usuario,
    carregando,
    login,
    cadastrar,
    recarregarPerfis,
    logout,
    temPerfil,
    isAdmin,
    isVendedor,
    isComprador,
    podeCriarLeilao,
    podeGerenciarLeilao,
    podeExcluirLeilao,
    podeDarLance,
    precisaEntrarParaDarLance,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth precisa ser usado dentro de um <AuthProvider>');
  }
  return context;
}