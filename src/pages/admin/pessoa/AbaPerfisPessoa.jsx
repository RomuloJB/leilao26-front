import { useCallback, useEffect, useState } from "react";
import { Alerta, Carregando, EstadoVazio, EtiquetaPerfil } from "../../../components/admin/EstadosAdmin";
import { useAuth } from "../../../context/AuthContext";
import perfilService from "../../../services/perfilService";
import pessoaPerfilService from "../../../services/pessoaPerfilService";
import { mensagemDoErro } from "../../../utils/erros";
import { DESCRICAO_PERFIL } from "../../../utils/perfis";

export default function AbaPerfisPessoa({ pessoa, ehProprioUsuario, onPerfisAlterados }) {
    const { recarregarPerfis } = useAuth();
    const [vinculos, setVinculos] = useState([]);
    const [perfis, setPerfis] = useState([]);
    const [perfilSelecionado, setPerfilSelecionado] = useState("");
    const [carregando, setCarregando] = useState(true);
    const [processandoId, setProcessandoId] = useState(null);
    const [erroCarregamento, setErroCarregamento] = useState("");
    const [erro, setErro] = useState("");
    const [sucesso, setSucesso] = useState("");

    const carregar = useCallback(async () => {
        setCarregando(true);
        setErroCarregamento("");
        try {
            const [resVinculos, resPerfis] = await Promise.all([
                pessoaPerfilService.buscarPorPessoa(pessoa.id),
                perfilService.buscarTodos(),
            ]);
            setVinculos(resVinculos.data);
            setPerfis(resPerfis.data);
        } catch (error) {
            setErroCarregamento(mensagemDoErro(error, "Não foi possível carregar os perfis."));
        } finally {
            setCarregando(false);
        }
    }, [pessoa.id]);

    useEffect(() => {
        carregar();
    }, [carregar]);

    const disponiveis = perfis.filter((perfil) => !vinculos.some((v) => v.perfilId === perfil.id));

    async function aplicarAlteracao(vinculosAtualizados, mensagem) {
        setVinculos(vinculosAtualizados);
        setSucesso(mensagem);
        onPerfisAlterados(vinculosAtualizados.map((v) => v.tipo));
        if (ehProprioUsuario) {
            await recarregarPerfis().catch(() => null);
        }
    }

    async function handleAdicionar(evento) {
        evento.preventDefault();
        setErro("");
        setSucesso("");
        if (!perfilSelecionado) {
            setErro("Selecione um perfil para adicionar.");
            return;
        }

        setProcessandoId("novo");
        try {
            const { data } = await pessoaPerfilService.atribuir(pessoa.id, Number(perfilSelecionado));
            setPerfilSelecionado("");
            await aplicarAlteracao([...vinculos, data], `Perfil ${data.tipo} adicionado.`);
        } catch (error) {
            setErro(mensagemDoErro(error, "Não foi possível adicionar o perfil."));
        } finally {
            setProcessandoId(null);
        }
    }

    async function handleRemover(vinculo) {
        const confirmou = window.confirm(`Remover o perfil ${vinculo.tipo} de "${pessoa.username}"?`);
        if (!confirmou) return;

        setErro("");
        setSucesso("");
        setProcessandoId(vinculo.id);
        try {
            await pessoaPerfilService.remover(vinculo.id);
            await aplicarAlteracao(
                vinculos.filter((v) => v.id !== vinculo.id),
                `Perfil ${vinculo.tipo} removido.`
            );
        } catch (error) {
            setErro(mensagemDoErro(error, "Não foi possível remover o perfil."));
        } finally {
            setProcessandoId(null);
        }
    }

    if (carregando) return <Carregando texto="Carregando perfis..." />;
    if (erroCarregamento) return <EstadoVazio titulo="Ocorreu um problema">{erroCarregamento}</EstadoVazio>;

    return (
        <div>
            <Alerta tipo="erro">{erro}</Alerta>
            <Alerta tipo="sucesso">{sucesso}</Alerta>

            {vinculos.length === 0 ? (
                <EstadoVazio titulo="Sem perfis">
                    Sem nenhum perfil, esta pessoa não consegue usar as funções do sistema.
                </EstadoVazio>
            ) : (
                <ul className="admin-lista">
                    {vinculos.map((vinculo) => {
                        const bloqueado = ehProprioUsuario && vinculo.tipo === "ADMIN";
                        return (
                            <li key={vinculo.id} className="admin-lista-item">
                                <div>
                                    <EtiquetaPerfil tipo={vinculo.tipo} />
                                    <p className="admin-ajuda">{DESCRICAO_PERFIL[vinculo.tipo]}</p>
                                </div>
                                <button
                                    type="button"
                                    className="admin-botao admin-botao-perigo admin-botao-pequeno"
                                    onClick={() => handleRemover(vinculo)}
                                    disabled={bloqueado || processandoId !== null}
                                    title={bloqueado ? "Você não pode remover o seu próprio perfil de ADMIN." : undefined}
                                >
                                    {processandoId === vinculo.id ? "Removendo..." : "Remover"}
                                </button>
                            </li>
                        );
                    })}
                </ul>
            )}

            <form className="admin-form-linha admin-espaco-topo" onSubmit={handleAdicionar}>
                <div className="admin-campo">
                    <label htmlFor="perfilSelecionado">Adicionar perfil</label>
                    <select
                        id="perfilSelecionado"
                        value={perfilSelecionado}
                        onChange={(evento) => setPerfilSelecionado(evento.target.value)}
                        disabled={disponiveis.length === 0 || processandoId !== null}
                    >
                        <option value="">
                            {disponiveis.length === 0 ? "Todos os perfis já foram atribuídos" : "Selecione um perfil"}
                        </option>
                        {disponiveis.map((perfil) => (
                            <option key={perfil.id} value={perfil.id}>{perfil.tipo}</option>
                        ))}
                    </select>
                </div>
                <button
                    type="submit"
                    className="admin-botao admin-botao-primario"
                    disabled={!perfilSelecionado || processandoId !== null}
                >
                    {processandoId === "novo" ? "Adicionando..." : "Adicionar"}
                </button>
            </form>
        </div>
    );
}
