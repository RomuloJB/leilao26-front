import api from '../api/axiosInstance';

export async function login(username, senha) {
  const response = await api.post('/auth/login', { username, senha });
  return response.data; // { token, id, username }
}

// O perfil não é enviado: o back-end cadastra sempre como COMPRADOR.
export async function cadastrar({ username, email, senha }) {
  const response = await api.post('/auth/registrar', { username, email, senha });
  return response.data; // { token, id, username, roles }
}

// Dados e perfis atuais de quem está logado (o perfil muda ao criar um leilão).
export async function buscarUsuarioLogado() {
  const response = await api.get('/auth/me');
  return response.data; // { id, username, roles }
}

export async function recuperarSenha(email) {
  const response = await api.post('/auth/recuperar-senha', { email });
  return response.data;
}

export async function alterarSenha({ email, codigo, novaSenha }) {
  const response = await api.post('/auth/alterar-senha', { email, codigo, novaSenha });
  return response.data;
}