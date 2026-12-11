import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import ErroCampo from '../../components/form/ErroCampo';
import useValidacao from '../../hooks/useValidacao';
import { validarUsername, validarEmail, validarNovaSenha, validarConfirmacaoSenha } from '../../utils/validacoes';
import './Cadastro.css';

const validarCadastro = (v) => ({
  username: validarUsername(v.username),
  email: validarEmail(v.email),
  senha: validarNovaSenha(v.senha),
  confirmarSenha: validarConfirmacaoSenha(v.senha, v.confirmarSenha),
});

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

  const { erroDo, tocar, propsCampo, validarTudo } = useValidacao(
    { username, email, senha, confirmarSenha },
    validarCadastro
  );

  // Atualiza o valor e marca o campo como tocado, pra mostrar o erro enquanto digita
  const alterar = (campo, setter) => (evento) => {
    setter(evento.target.value);
    tocar(campo);
  };

  async function handleSubmit(evento) {
    evento.preventDefault();
    setErro('');

    if (!validarTudo()) return;

    setCarregando(true);

    try {
      await cadastrar({ username: username.trim(), email: email.trim(), senha });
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
          type="text"
          value={username}
          onChange={alterar('username', setUsername)}
          autoComplete="username"
          disabled={carregando}
          required
          {...propsCampo('username', 'cadastro-input')}
        />
        <ErroCampo campo="username" mensagem={erroDo('username')} />

        <label className="cadastro-label" htmlFor="email">
          E-mail
        </label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={alterar('email', setEmail)}
          autoComplete="email"
          disabled={carregando}
          required
          {...propsCampo('email', 'cadastro-input')}
        />
        <ErroCampo campo="email" mensagem={erroDo('email')} />

        <label className="cadastro-label" htmlFor="senha">
          Senha
        </label>
        <input
          id="senha"
          type="password"
          value={senha}
          onChange={alterar('senha', setSenha)}
          autoComplete="new-password"
          disabled={carregando}
          required
          {...propsCampo('senha', 'cadastro-input')}
        />
        <ErroCampo campo="senha" mensagem={erroDo('senha')} />

        <label className="cadastro-label" htmlFor="confirmarSenha">
          Confirmar senha
        </label>
        <input
          id="confirmarSenha"
          type="password"
          value={confirmarSenha}
          onChange={alterar('confirmarSenha', setConfirmarSenha)}
          autoComplete="new-password"
          disabled={carregando}
          required
          {...propsCampo('confirmarSenha', 'cadastro-input')}
        />
        <ErroCampo campo="confirmarSenha" mensagem={erroDo('confirmarSenha')} />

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
