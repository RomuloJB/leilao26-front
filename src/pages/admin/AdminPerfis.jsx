import { useCallback, useEffect, useState } from "react";
import AdminLayout from "../../components/admin/AdminLayout";
import { Alerta, Carregando, EstadoVazio, EtiquetaPerfil } from "../../components/admin/EstadosAdmin";
import perfilService from "../../services/perfilService";
import { mensagemDoErro } from "../../utils/erros";
import { DESCRICAO_PERFIL, TIPOS_PERFIL } from "../../utils/perfis";

export default function AdminPerfis() {
    const [perfis, setPerfis] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [erroCarregamento, setErroCarregamento] = useState("");
    const [erro, setErro] = useState("");
    const [sucesso, setSucesso] = useState("");
    const [novoTipo, setNovoTipo] = useState("");
    const [edicao, setEdicao] = useState(null);
    const [processandoId, setProcessandoId] = useState(null);

    const carregar = useCallback(() => {
        setCarregando(true);
        setErroCarregamento("");
        perfilService.buscarTodos()
            .then((res) => setPerfis(res.data))
            .catch((error) => setErroCarregamento(mensagemDoErro(error, "Não foi possível carregar os perfis.")))
            .finally(() => setCarregando(false));
    }, []);

    useEffect(() => {
        carregar();
    }, [carregar]);

    const tiposDisponiveis = TIPOS_PERFIL.filter((tipo) => !perfis.some((perfil) => perfil.tipo === tipo));

    function limparMensagens() {
        setErro("");
        setSucesso("");
    }

    async function handleCriar(evento) {
        evento.preventDefault();
        limparMensagens();
        if (!novoTipo) {
            setErro("Selecione o tipo do perfil.");
            return;
        }

        setProcessandoId("novo");
        try {
            const { data } = await perfilService.criar({ tipo: novoTipo });
            setPerfis((atuais) => [...atuais, data]);
            setNovoTipo("");
            setSucesso(`Perfil ${data.tipo} cadastrado.`);
        } catch (error) {
            setErro(mensagemDoErro(error, "Não foi possível cadastrar o perfil."));
        } finally {
            setProcessandoId(null);
        }
    }

    async function handleSalvarEdicao(perfil) {
        limparMensagens();
        if (edicao.tipo === perfil.tipo) {
            setEdicao(null);
            return;
        }

        setProcessandoId(perfil.id);
        try {
            const { data } = await perfilService.atualizar(perfil.id, { tipo: edicao.tipo });
            setPerfis((atuais) => atuais.map((p) => (p.id === perfil.id ? data : p)));
            setEdicao(null);
            setSucesso(`Perfil alterado para ${data.tipo}.`);
        } catch (error) {
            setErro(mensagemDoErro(error, "Não foi possível alterar o perfil."));
        } finally {
            setProcessandoId(null);
        }
    }

    async function handleExcluir(perfil) {
        if (!window.confirm(`Excluir o perfil ${perfil.tipo}?`)) return;

        limparMensagens();
        setProcessandoId(perfil.id);
        try {
            await perfilService.excluir(perfil.id);
            setPerfis((atuais) => atuais.filter((p) => p.id !== perfil.id));
            setSucesso(`Perfil ${perfil.tipo} excluído.`);
        } catch (error) {
            setErro(mensagemDoErro(error, "Não foi possível excluir o perfil."));
        } finally {
            setProcessandoId(null);
        }
    }

    return (
        <AdminLayout titulo="Perfis" subtitulo="Tipos de perfil que podem ser atribuídos às pessoas.">
            <Alerta tipo="erro">{erro}</Alerta>
            <Alerta tipo="sucesso">{sucesso}</Alerta>

            <section className="admin-cartao">
                <h2>Cadastrar perfil</h2>
                {tiposDisponiveis.length === 0 && !carregando ? (
                    <p className="admin-ajuda">
                        Todos os tipos de perfil ({TIPOS_PERFIL.join(", ")}) já estão cadastrados.
                    </p>
                ) : (
                    <form className="admin-form-linha" onSubmit={handleCriar}>
                        <div className="admin-campo">
                            <label htmlFor="novoTipo">Tipo</label>
                            <select id="novoTipo" value={novoTipo} onChange={(evento) => setNovoTipo(evento.target.value)}
                                disabled={processandoId !== null}>
                                <option value="">Selecione</option>
                                {tiposDisponiveis.map((tipo) => <option key={tipo} value={tipo}>{tipo}</option>)}
                            </select>
                        </div>
                        <button type="submit" className="admin-botao admin-botao-primario"
                            disabled={!novoTipo || processandoId !== null}>
                            {processandoId === "novo" ? "Cadastrando..." : "Cadastrar"}
                        </button>
                    </form>
                )}
            </section>

            <section className="admin-cartao">
                <h2>Perfis cadastrados</h2>
                <p className="admin-ajuda">Perfis atribuídos a pessoas não podem ser alterados nem excluídos.</p>

                {carregando && <Carregando texto="Carregando perfis..." />}

                {!carregando && erroCarregamento && (
                    <EstadoVazio titulo="Ocorreu um problema">{erroCarregamento}</EstadoVazio>
                )}

                {!carregando && !erroCarregamento && perfis.length === 0 && (
                    <EstadoVazio titulo="Nenhum perfil cadastrado" />
                )}

                {!carregando && !erroCarregamento && perfis.length > 0 && (
                    <table className="admin-tabela">
                        <thead>
                            <tr>
                                <th>Tipo</th>
                                <th>Pessoas</th>
                                <th />
                            </tr>
                        </thead>
                        <tbody>
                            {perfis.map((perfil) => {
                                const editando = edicao?.id === perfil.id;
                                return (
                                    <tr key={perfil.id}>
                                        <td>
                                            {editando ? (
                                                <div className="admin-campo">
                                                    <select
                                                        aria-label="Novo tipo do perfil"
                                                        value={edicao.tipo}
                                                        onChange={(evento) => setEdicao({ id: perfil.id, tipo: evento.target.value })}
                                                    >
                                                        {TIPOS_PERFIL.map((tipo) => <option key={tipo} value={tipo}>{tipo}</option>)}
                                                    </select>
                                                </div>
                                            ) : (
                                                <>
                                                    <EtiquetaPerfil tipo={perfil.tipo} />
                                                    <p className="admin-ajuda">{DESCRICAO_PERFIL[perfil.tipo]}</p>
                                                </>
                                            )}
                                        </td>
                                        <td>{perfil.totalPessoas}</td>
                                        <td className="admin-col-acoes">
                                            <div className="admin-acoes">
                                                {editando ? (
                                                    <>
                                                        <button type="button" className="admin-botao admin-botao-primario admin-botao-pequeno"
                                                            onClick={() => handleSalvarEdicao(perfil)} disabled={processandoId !== null}>
                                                            {processandoId === perfil.id ? "Salvando..." : "Salvar"}
                                                        </button>
                                                        <button type="button" className="admin-botao admin-botao-secundario admin-botao-pequeno"
                                                            onClick={() => setEdicao(null)} disabled={processandoId !== null}>
                                                            Cancelar
                                                        </button>
                                                    </>
                                                ) : (
                                                    <>
                                                        <button type="button" className="admin-botao admin-botao-secundario admin-botao-pequeno"
                                                            onClick={() => { limparMensagens(); setEdicao({ id: perfil.id, tipo: perfil.tipo }); }}
                                                            disabled={processandoId !== null}>
                                                            Editar
                                                        </button>
                                                        <button type="button" className="admin-botao admin-botao-perigo admin-botao-pequeno"
                                                            onClick={() => handleExcluir(perfil)} disabled={processandoId !== null}>
                                                            {processandoId === perfil.id ? "Excluindo..." : "Excluir"}
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
            </section>
        </AdminLayout>
    );
}
