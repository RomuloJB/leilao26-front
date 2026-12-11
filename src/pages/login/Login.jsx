import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import ErroCampo from '../../components/form/ErroCampo';
import useValidacao from '../../hooks/useValidacao';
import { obrigatorio } from '../../utils/validacoes';
import './Login.css';

// No login só checamos se os campos foram preenchidos: regras de formato/tamanho
// poderiam barrar contas antigas criadas antes dessas regras existirem.
const validarLogin = (v) => ({
  username: obrigatorio(v.username, 'Informe o usuário ou e-mail.'),
  senha: obrigatorio(v.senha, 'Informe a senha.'),
});

export default function Login() {
  const [username, setUsername] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const { erroDo, tocar, propsCampo, validarTudo } = useValidacao({ username, senha }, validarLogin);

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
      await login(username.trim(), senha);
      // volta pra página de onde veio (ex.: o leilão em que ia dar lance)
      navigate(location.state?.from || '/', { replace: true });
    } catch (err) {
      const status = err.response?.status;
      if (status === 401 || status === 403) {
        setErro('Usuário ou senha inválidos.');
      } else {
        setErro('Não foi possível conectar ao servidor. Tente novamente.');
      }
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={handleSubmit} noValidate>
        <h1 className="login-title">Entrar</h1>
        <p className="login-subtitle">Acesse sua conta para continuar dando lances</p>

        <label className="login-label" htmlFor="username">
          Usuário ou e-mail
        </label>
        <input
          id="username"
          type="text"
          value={username}
          onChange={alterar('username', setUsername)}
          autoComplete="username"
          disabled={carregando}
          required
          {...propsCampo('username', 'login-input')}
        />
        <ErroCampo campo="username" mensagem={erroDo('username')} />

        <label className="login-label" htmlFor="senha">
          Senha
        </label>
        <input
          id="senha"
          type="password"
          value={senha}
          onChange={alterar('senha', setSenha)}
          autoComplete="current-password"
          disabled={carregando}
          required
          {...propsCampo('senha', 'login-input')}
        />
        <ErroCampo campo="senha" mensagem={erroDo('senha')} />

        {erro && (
          <div className="login-erro" role="alert">
            {erro}
          </div>
        )}

        <button className="login-botao" type="submit" disabled={carregando}>
          {carregando ? 'Entrando...' : 'Entrar'}
        </button>

        <p className="login-cadastro">
          Não tem uma conta? <Link to="/cadastro">Cadastre-se</Link>
        </p>

        <p className="login-cadastro">
          <Link to="/recuperar-senha">Esqueci minha senha</Link>
        </p>
      </form>
    </div>
  );
}
