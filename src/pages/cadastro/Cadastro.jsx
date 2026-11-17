import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Cadastro.css';

// O perfil não é escolhido aqui: o back-end cadastra todo mundo como COMPRADOR
// e troca para VENDEDOR quando a pessoa cria o primeiro leilão.
export default function Cadastro() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  const { cadastrar } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(evento) {
    evento.preventDefault();
    setErro('');

    if (senha !== confirmarSenha) {
      setErro('As senhas não coincidem.');
      return;
    }

    setCarregando(true);

    try {
      await cadastrar({ username, email, senha });
      navigate('/');
    } catch (err) {
      const status = err.response?.status;
      const mensagem = err.response?.data?.message;
      if (status === 409) {
        setErro(mensagem || 'Já existe uma conta com esse usuário ou e-mail.');
      } else if (status === 400) {
        setErro(mensagem || 'Verifique os dados informados e tente novamente.');
      } else {
        setErro('Não foi possível concluir o cadastro. Tente novamente.');
      }
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="cadastro-page">
      <form className="cadastro-card" onSubmit={handleSubmit} noValidate>
        <h1 className="cadastro-title">Criar conta</h1>
        <p className="cadastro-subtitle">
          Cadastre-se para participar dos leilões
        </p>

        <label className="cadastro-label" htmlFor="username">
          Usuário
        </label>
        <input
          id="username"
          className="cadastro-input"
          type="text"
          value={username}
          onChange={(evento) => setUsername(evento.target.value)}
          autoComplete="username"
          disabled={carregando}
          required
        />

        <label className="cadastro-label" htmlFor="email">
          E-mail
        </label>
        <input
          id="email"
          className="cadastro-input"
          type="email"
          value={email}
          onChange={(evento) => setEmail(evento.target.value)}
          autoComplete="email"
          disabled={carregando}
          required
        />

        <label className="cadastro-label" htmlFor="senha">
          Senha
        </label>
        <input
          id="senha"
          className="cadastro-input"
          type="password"
          value={senha}
          onChange={(evento) => setSenha(evento.target.value)}
          autoComplete="new-password"
          disabled={carregando}
          required
        />

        <label className="cadastro-label" htmlFor="confirmarSenha">
          Confirmar senha
        </label>
        <input
          id="confirmarSenha"
          className="cadastro-input"
          type="password"
          value={confirmarSenha}
          onChange={(evento) => setConfirmarSenha(evento.target.value)}
          autoComplete="new-password"
          disabled={carregando}
          required
        />

        {erro && (
          <div className="cadastro-erro" role="alert">
            {erro}
          </div>
        )}

        <div className="cadastro-acoes">
          <Link to="/login" className="cadastro-botao-secundario">Cancelar</Link>
          <button className="cadastro-botao" type="submit" disabled={carregando}>
            {carregando ? 'Cadastrando...' : 'Cadastrar'}
          </button>
        </div>

        <p className="cadastro-login">
          Já tem uma conta? <Link to="/login">Entrar</Link>
        </p>
      </form>
    </div>
  );
}