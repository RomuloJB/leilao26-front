import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { alterarSenha } from '../../services/authService';
import ErroCampo from '../../components/form/ErroCampo';
import useValidacao from '../../hooks/useValidacao';
import { validarEmail, validarCodigo, validarNovaSenha, validarConfirmacaoSenha } from '../../utils/validacoes';
import '../login/Login.css';

const validarAlteracao = (v) => ({
  email: validarEmail(v.email),
  codigo: validarCodigo(v.codigo),
  novaSenha: validarNovaSenha(v.novaSenha),
  confirmarSenha: validarConfirmacaoSenha(v.novaSenha, v.confirmarSenha),
});

export default function AlterarSenha() {
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState(searchParams.get('email') || '');
  const [codigo, setCodigo] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);
  const navigate = useNavigate();

  const { erroDo, tocar, propsCampo, validarTudo } = useValidacao(
    { email, codigo, novaSenha, confirmarSenha },
    validarAlteracao
  );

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
      await alterarSenha({ email: email.trim(), codigo, novaSenha });
      alert('Senha alterada com sucesso! Faça login com a nova senha.');
      navigate('/login');
    } catch (err) {
      const status = err.response?.status;
      const mensagem = err.response?.data?.message;
      if (status === 400) {
        setErro(mensagem || 'Verifique os dados informados e tente novamente.');
      } else {
        setErro('Não foi possível alterar a senha. Verifique os dados e tente novamente.');
      }
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={handleSubmit} noValidate>
        <h1 className="login-title">Alterar senha</h1>
        <p className="login-subtitle">Informe o código recebido e defina uma nova senha</p>

        <label className="login-label" htmlFor="email">E-mail</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={alterar('email', setEmail)}
          autoComplete="email"
          disabled={carregando}
          required
          {...propsCampo('email', 'login-input')}
        />
        <ErroCampo campo="email" mensagem={erroDo('email')} />

        <label className="login-label" htmlFor="codigo">Código</label>
        <input
          id="codigo"
          type="text"
          inputMode="numeric"
          maxLength={6}
          value={codigo}
          onChange={(evento) => {
            setCodigo(evento.target.value.replace(/\D/g, '')); // aceita só dígitos
            tocar('codigo');
          }}
          autoComplete="one-time-code"
          disabled={carregando}
          required
          {...propsCampo('codigo', 'login-input')}
        />
        <ErroCampo campo="codigo" mensagem={erroDo('codigo')} />

        <label className="login-label" htmlFor="novaSenha">Nova senha</label>
        <input
          id="novaSenha"
          type="password"
          value={novaSenha}
          onChange={alterar('novaSenha', setNovaSenha)}
          autoComplete="new-password"
          disabled={carregando}
          required
          {...propsCampo('novaSenha', 'login-input')}
        />
        <ErroCampo campo="novaSenha" mensagem={erroDo('novaSenha')} />

        <label className="login-label" htmlFor="confirmarSenha">Confirmar senha</label>
        <input
          id="confirmarSenha"
          type="password"
          value={confirmarSenha}
          onChange={alterar('confirmarSenha', setConfirmarSenha)}
          autoComplete="new-password"
          disabled={carregando}
          required
          {...propsCampo('confirmarSenha', 'login-input')}
        />
        <ErroCampo campo="confirmarSenha" mensagem={erroDo('confirmarSenha')} />

        {erro && <div className="login-erro" role="alert">{erro}</div>}

        <div className="login-acoes">
          <button type="button" className="login-botao-secundario" onClick={() => navigate('/login')} disabled={carregando}>
            Cancelar
          </button>
          <button className="login-botao" type="submit" disabled={carregando}>
            {carregando ? 'Alterando...' : 'Alterar senha'}
          </button>
        </div>
      </form>
    </div>
  );
}
