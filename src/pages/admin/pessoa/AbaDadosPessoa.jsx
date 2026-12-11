import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Alerta } from "../../../components/admin/EstadosAdmin";
import ErroCampo from "../../../components/form/ErroCampo";
import { useAuth } from "../../../context/AuthContext";
import useValidacao from "../../../hooks/useValidacao";
import pessoaService from "../../../services/pessoaService";
import { mensagemDoErro } from "../../../utils/erros";
import { validarEmail, validarUsername } from "../../../utils/validacoes";

const validarDados = (v) => ({
    username: validarUsername(v.username),
    email: validarEmail(v.email),
});

export default function AbaDadosPessoa({ pessoa, ehProprioUsuario, onAtualizada }) {
    const { logout } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ username: pessoa.username, email: pessoa.email });
    const [salvando, setSalvando] = useState(false);
    const [erro, setErro] = useState("");
    const [sucesso, setSucesso] = useState("");

    const { erroDo, tocar, propsCampo, validarTudo } = useValidacao(form, validarDados);

    const alterado = form.username.trim() !== pessoa.username || form.email.trim() !== pessoa.email;

    function handleChange(evento) {
        const { name, value } = evento.target;
        setForm((atual) => ({ ...atual, [name]: value }));
        tocar(name);
        setSucesso("");
    }

    async function handleSubmit(evento) {
        evento.preventDefault();
        setErro("");
        setSucesso("");
        if (!validarTudo()) return;

        setSalvando(true);
        try {
            const { data } = await pessoaService.atualizar(pessoa.id, {
                username: form.username.trim(),
                email: form.email.trim(),
            });

            if (ehProprioUsuario && data.username !== pessoa.username) {
                alert("Seu nome de usuário foi alterado. Entre novamente usando o novo usuário.");
                logout();
                navigate("/login", { replace: true });
                return;
            }

            onAtualizada(data);
            setForm({ username: data.username, email: data.email });
            setSucesso("Dados atualizados com sucesso.");
            setSalvando(false);
        } catch (error) {
            setErro(mensagemDoErro(error, "Não foi possível salvar as alterações."));
            setSalvando(false);
        }
    }

    return (
        <form className="admin-form" onSubmit={handleSubmit} noValidate>
            <Alerta tipo="erro">{erro}</Alerta>
            <Alerta tipo="sucesso">{sucesso}</Alerta>

            <div className="admin-campo">
                <label htmlFor="username">Usuário *</label>
                <input id="username" name="username" value={form.username} onChange={handleChange}
                    disabled={salvando} {...propsCampo("username")} />
                <ErroCampo campo="username" mensagem={erroDo("username")} />
                {ehProprioUsuario && (
                    <p className="admin-ajuda">Se você alterar o seu próprio usuário, será preciso entrar novamente.</p>
                )}
            </div>

            <div className="admin-campo">
                <label htmlFor="email">E-mail *</label>
                <input id="email" name="email" type="email" value={form.email} onChange={handleChange}
                    disabled={salvando} {...propsCampo("email")} />
                <ErroCampo campo="email" mensagem={erroDo("email")} />
            </div>

            <div className="admin-acoes">
                <button type="submit" className="admin-botao admin-botao-primario" disabled={salvando || !alterado}>
                    {salvando ? "Salvando..." : "Salvar alterações"}
                </button>
            </div>
        </form>
    );
}
