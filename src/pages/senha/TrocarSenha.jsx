import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import pessoaService from '../../services/pessoaService';
import '../login/Login.css';

// Troca de senha com o usuário já logado (diferente do AlterarSenha, que usa o código enviado por e-mail)
export default function TrocarSenha() {
  const [senhaAtual, setSenhaAtual] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(evento) {
    evento.preventDefault();
    setErro('');

    if (novaSenha !== confirmarSenha) {
      setErro('As senhas não coincidem.');
      return;
    }

    setCarregando(true);

    try {
      await pessoaService.trocarSenha({ senhaAtual, novaSenha });
      alert('Senha alterada com sucesso!');
      navigate('/');
    } catch (err) {
      const status = err.response?.status;
      const mensagem = err.response?.data?.message;
      if (status === 400) {
        setErro(mensagem || 'Verifique os dados informados e tente novamente.');
      } else if (status === 401 || status === 403) {
        setErro('Sua sessão expirou. Faça login novamente.');
      } else {
        setErro('Não foi possível alterar a senha. Tente novamente.');
      }
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={handleSubmit} noValidate>
        <h1 className="login-title">Trocar senha</h1>
        <p className="login-subtitle">Confirme sua senha atual e defina uma nova senha</p>

        <label className="login-label" htmlFor="senhaAtual">Senha atual</label>
        <input
          id="senhaAtual"
          className="login-input"
          type="password"
          value={senhaAtual}
          onChange={(evento) => setSenhaAtual(evento.target.value)}
          autoComplete="current-password"
          disabled={carregando}
          required
        />

        <label className="login-label" htmlFor="novaSenha">Nova senha</label>
        <input
          id="novaSenha"
          className="login-input"
          type="password"
          value={novaSenha}
          onChange={(evento) => setNovaSenha(evento.target.value)}
          autoComplete="new-password"
          disabled={carregando}
          required
        />

        <label className="login-label" htmlFor="confirmarSenha">Confirmar nova senha</label>
        <input
          id="confirmarSenha"
          className="login-input"
          type="password"
          value={confirmarSenha}
          onChange={(evento) => setConfirmarSenha(evento.target.value)}
          autoComplete="new-password"
          disabled={carregando}
          required
        />

        {erro && <div className="login-erro" role="alert">{erro}</div>}

        <div className="login-acoes">
          <button type="button" className="login-botao-secundario" onClick={() => navigate(-1)} disabled={carregando}>
            Cancelar
          </button>
          <button className="login-botao" type="submit" disabled={carregando}>
            {carregando ? 'Salvando...' : 'Trocar senha'}
          </button>
        </div>
      </form>
    </div>
  );
}
