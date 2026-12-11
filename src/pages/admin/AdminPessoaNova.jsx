import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AdminLayout from "../../components/admin/AdminLayout";
import { Alerta } from "../../components/admin/EstadosAdmin";
import ErroCampo from "../../components/form/ErroCampo";
import useValidacao from "../../hooks/useValidacao";
import pessoaService from "../../services/pessoaService";
import { mensagemDoErro } from "../../utils/erros";
import { validarConfirmacaoSenha, validarEmail, validarNovaSenha, validarUsername } from "../../utils/validacoes";

const validarPessoa = (v) => ({
    username: validarUsername(v.username),
    email: validarEmail(v.email),
    senha: validarNovaSenha(v.senha),
    confirmarSenha: validarConfirmacaoSenha(v.senha, v.confirmarSenha),
});

export default function AdminPessoaNova() {
    const navigate = useNavigate();
    const [form, setForm] = useState({ username: "", email: "", senha: "", confirmarSenha: "" });
    const [salvando, setSalvando] = useState(false);
    const [erro, setErro] = useState("");

    const { erroDo, tocar, propsCampo, validarTudo } = useValidacao(form, validarPessoa);

    function handleChange(evento) {
        const { name, value } = evento.target;
        setForm((atual) => ({ ...atual, [name]: value }));
        tocar(name);
    }

    async function handleSubmit(evento) {
        evento.preventDefault();
        setErro("");
        if (!validarTudo()) return;

        setSalvando(true);
        try {
            const { data } = await pessoaService.criar({
                username: form.username.trim(),
                email: form.email.trim(),
                senha: form.senha,
            });
            navigate(`/admin/pessoas/${data.id}`, {
                state: { mensagem: `Conta "${data.username}" criada com o perfil COMPRADOR. Ajuste os perfis na aba Perfis, se precisar.` },
            });
        } catch (error) {
            setErro(mensagemDoErro(error, "Não foi possível criar a conta."));
            setSalvando(false);
        }
    }

    return (
        <AdminLayout titulo="Nova pessoa" subtitulo="A conta é criada com o perfil COMPRADOR." voltarPara="/admin/pessoas" voltarTexto="← Pessoas">
            <form className="admin-cartao admin-form" onSubmit={handleSubmit} noValidate>
                <Alerta tipo="erro">{erro}</Alerta>

                <div className="admin-campo">
                    <label htmlFor="username">Usuário *</label>
                    <input id="username" name="username" value={form.username} onChange={handleChange}
                        autoComplete="off" disabled={salvando} {...propsCampo("username")} />
                    <ErroCampo campo="username" mensagem={erroDo("username")} />
                </div>

                <div className="admin-campo">
                    <label htmlFor="email">E-mail *</label>
                    <input id="email" name="email" type="email" value={form.email} onChange={handleChange}
                        autoComplete="off" disabled={salvando} {...propsCampo("email")} />
                    <ErroCampo campo="email" mensagem={erroDo("email")} />
                </div>

                <div className="admin-campo">
                    <label htmlFor="senha">Senha *</label>
                    <input id="senha" name="senha" type="password" value={form.senha} onChange={handleChange}
                        autoComplete="new-password" disabled={salvando} {...propsCampo("senha")} />
                    <ErroCampo campo="senha" mensagem={erroDo("senha")} />
                </div>

                <div className="admin-campo">
                    <label htmlFor="confirmarSenha">Confirmar senha *</label>
                    <input id="confirmarSenha" name="confirmarSenha" type="password" value={form.confirmarSenha}
                        onChange={handleChange} autoComplete="new-password" disabled={salvando}
                        {...propsCampo("confirmarSenha")} />
                    <ErroCampo campo="confirmarSenha" mensagem={erroDo("confirmarSenha")} />
                </div>

                <div className="admin-acoes">
                    <button type="submit" className="admin-botao admin-botao-primario" disabled={salvando}>
                        {salvando ? "Criando..." : "Criar conta"}
                    </button>
                    <Link to="/admin/pessoas" className="admin-botao admin-botao-secundario">Cancelar</Link>
                </div>
            </form>
        </AdminLayout>
    );
}
