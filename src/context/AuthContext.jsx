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
  return leilao.status !== 'ENCERRADO' && leilao.status !== 'CANCELADO';
}

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  // enquanto "carregando" é true, ainda não sabemos se existe uma sessão salva no localStorage. Usado pra não "piscar" a tela de login em reloads.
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

  // verifica a cada 1min se o token venceu enquanto a aba está aberta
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

  // o back-end já devolve um token no cadastro (igual ao login), então o usuário fica autenticado automaticamente assim que se cadastra.
  async function cadastrar(dadosCadastro) {
    const dados = await cadastrarService(dadosCadastro);
    salvarSessao(dados);
  }

  // Busca os perfis atuais no back-end. Usado depois de criar um leilão,
  // quando o perfil COMPRADOR passa a ser VENDEDOR. O token continua o mesmo.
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

  // ---- Permissões ----
  // Regras centralizadas aqui pra não espalhar "usuario?.roles?.includes(...)" pelas páginas.
  // Espelham o que o back-end valida em LeilaoController.verificarPermissao.

  const temPerfil = useCallback(
    (tipoPerfil) => usuario?.roles?.includes(tipoPerfil) ?? false,
    [usuario]
  );

  const isAdmin = temPerfil('ADMIN');
  const isVendedor = temPerfil('VENDEDOR');
  const isComprador = temPerfil('COMPRADOR');

  // COMPRADOR e VENDEDOR têm os mesmos direitos: os dois compram e vendem.
  // A diferença é só que o VENDEDOR já criou algum leilão.
  const podeComprarEVender = isComprador || isVendedor;

  // Qualquer usuário logado pode criar leilão (criar é o que faz o COMPRADOR virar VENDEDOR).
  const podeCriarLeilao = isAdmin || podeComprarEVender;

  // Editar/excluir: admin pode tudo; os demais só nos leilões que eles mesmos criaram.
  // useCallback pra função ser estável e poder entrar em deps de useEffect sem causar loop.
  const podeGerenciarLeilao = useCallback(
    (leilao) => {
      if (!usuario || !leilao) return false;
      if (isAdmin) return true;
      return leilao.vendedorId === usuario.id;
    },
    [usuario, isAdmin]
  );

  // Excluir tem uma regra a mais: o leilão precisa estar ENCERRADO ou CANCELADO.
  // Vale pro admin também — leilão aberto tem que ser cancelado/encerrado antes.
  // (O back-end revalida em LeilaoService.excluirLeilao.)
  const podeExcluirLeilao = useCallback(
    (leilao) => {
      if (!podeGerenciarLeilao(leilao)) return false;
      return leilao.status === 'ENCERRADO' || leilao.status === 'CANCELADO';
    },
    [podeGerenciarLeilao]
  );

  // Dar lance: COMPRADOR ou VENDEDOR, só em leilão que ainda aceita lances
  // e nunca no próprio leilão.
  // (O back-end revalida tudo isso e ainda checa valor mínimo/incremento.)
  const podeDarLance = useCallback(
    (leilao) => {
      if (!usuario || !leilao || !podeComprarEVender) return false;
      if (leilao.vendedorId === usuario.id) return false;
      return leilaoAceitaLances(leilao);
    },
    [usuario, podeComprarEVender]
  );

  // Visitante não logado vendo um leilão aberto: mostra "Entre para dar lance" no lugar do botão.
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