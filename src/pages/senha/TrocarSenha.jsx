import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import pessoaService from '../../services/pessoaService';
import ErroCampo from '../../components/form/ErroCampo';
import useValidacao from '../../hooks/useValidacao';
import { obrigatorio, validarNovaSenha, validarConfirmacaoSenha } from '../../utils/validacoes';
import '../login/Login.css';

const validarTroca = (v) => ({
  // senha atual: só obrigatória (pode ser de antes das regras de senha existirem)
  senhaAtual: obrigatorio(v.senhaAtual, 'Informe a senha atual.'),
  novaSenha:
    validarNovaSenha(v.novaSenha) ||
    (v.senhaAtual && v.novaSenha === v.senhaAtual ? 'A nova senha deve ser diferente da atual.' : null),
  confirmarSenha: validarConfirmacaoSenha(v.novaSenha, v.confirmarSenha),
});

// Troca de senha com o usuário já logado (diferente do AlterarSenha, que usa o código enviado por e-mail)
export default function TrocarSenha() {
  const [senhaAtual, setSenhaAtual] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);
  const navigate = useNavigate();

  const { erroDo, tocar, propsCampo, validarTudo } = useValidacao(
    { senhaAtual, novaSenha, confirmarSenha },
    validarTroca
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
          type="password"
          value={senhaAtual}
          onChange={alterar('senhaAtual', setSenhaAtual)}
          autoComplete="current-password"
          disabled={carregando}
          required
          {...propsCampo('senhaAtual', 'login-input')}
        />
        <ErroCampo campo="senhaAtual" mensagem={erroDo('senhaAtual')} />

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

        <label className="login-label" htmlFor="confirmarSenha">Confirmar nova senha</label>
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
