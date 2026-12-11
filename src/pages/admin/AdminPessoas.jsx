import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AdminLayout from "../../components/admin/AdminLayout";
import { Alerta, Carregando, EstadoVazio, EtiquetaPerfil } from "../../components/admin/EstadosAdmin";
import Paginacao from "../../components/paginacao/Paginacao";
import { useAuth } from "../../context/AuthContext";
import pessoaService from "../../services/pessoaService";
import { mensagemDoErro } from "../../utils/erros";

const ITENS_POR_PAGINA = 10;
const ESPERA_BUSCA_MS = 300;

export default function AdminPessoas() {
    const { usuario } = useAuth();
    const [pessoas, setPessoas] = useState([]);
    const [termo, setTermo] = useState("");
    const [carregando, setCarregando] = useState(true);
    const [erroCarregamento, setErroCarregamento] = useState("");
    const [erro, setErro] = useState("");
    const [sucesso, setSucesso] = useState("");
    const [pagina, setPagina] = useState(1);
    const [excluindoId, setExcluindoId] = useState(null);

    useEffect(() => {
        let ativo = true;
        const temporizador = setTimeout(() => {
            setCarregando(true);
            setErroCarregamento("");
            pessoaService.buscar(termo)
                .then((res) => {
                    if (!ativo) return;
                    setPessoas(res.data);
                    setPagina(1);
                })
                .catch((error) => {
                    if (ativo) setErroCarregamento(mensagemDoErro(error, "Não foi possível carregar as pessoas."));
                })
                .finally(() => {
                    if (ativo) setCarregando(false);
                });
        }, termo ? ESPERA_BUSCA_MS : 0);

        return () => {
            ativo = false;
            clearTimeout(temporizador);
        };
    }, [termo]);

    const totalPaginas = Math.max(1, Math.ceil(pessoas.length / ITENS_POR_PAGINA));
    const paginaAtual = Math.min(pagina, totalPaginas);
    const inicio = (paginaAtual - 1) * ITENS_POR_PAGINA;
    const pessoasDaPagina = pessoas.slice(inicio, inicio + ITENS_POR_PAGINA);

    async function handleExcluir(pessoa) {
        const confirmou = window.confirm(
            `Excluir a conta "${pessoa.username}"? Esta ação não pode ser desfeita.`
        );
        if (!confirmou) return;

        setErro("");
        setSucesso("");
        setExcluindoId(pessoa.id);
        try {
            await pessoaService.excluir(pessoa.id);
            setPessoas((atuais) => atuais.filter((p) => p.id !== pessoa.id));
            setSucesso(`A conta "${pessoa.username}" foi excluída.`);
        } catch (error) {
            setErro(mensagemDoErro(error, "Não foi possível excluir a pessoa."));
        } finally {
            setExcluindoId(null);
        }
    }

    return (
        <AdminLayout titulo="Pessoas" subtitulo="Busque, edite e gerencie os perfis das contas cadastradas.">
            <div className="admin-barra">
                <input
                    type="search"
                    className="admin-busca"
                    placeholder="Buscar por usuário ou e-mail..."
                    value={termo}
                    onChange={(evento) => setTermo(evento.target.value)}
                    aria-label="Buscar pessoas"
                />
                <Link to="/admin/pessoas/nova" className="admin-botao admin-botao-primario">
                    + Nova pessoa
                </Link>
            </div>

            <Alerta tipo="erro">{erro}</Alerta>
            <Alerta tipo="sucesso">{sucesso}</Alerta>

            <section className="admin-cartao">
                {carregando && <Carregando texto="Carregando pessoas..." />}

                {!carregando && erroCarregamento && (
                    <EstadoVazio titulo="Ocorreu um problema">{erroCarregamento}</EstadoVazio>
                )}

                {!carregando && !erroCarregamento && pessoas.length === 0 && (
                    <EstadoVazio titulo="Nenhuma pessoa encontrada">
                        {termo ? "Nenhuma conta corresponde à busca." : "Ainda não há contas cadastradas."}
                    </EstadoVazio>
                )}

                {!carregando && !erroCarregamento && pessoas.length > 0 && (
                    <>
                        <table className="admin-tabela">
                            <thead>
                                <tr>
                                    <th>Usuário</th>
                                    <th className="admin-col-opcional">E-mail</th>
                                    <th>Perfis</th>
                                    <th className="admin-col-opcional">Situação</th>
                                    <th />
                                </tr>
                            </thead>
                            <tbody>
                                {pessoasDaPagina.map((pessoa) => {
                                    const ehVoceMesmo = usuario?.id === pessoa.id;
                                    return (
                                        <tr key={pessoa.id}>
                                            <td>
                                                <strong>{pessoa.username}</strong>
                                                {ehVoceMesmo && <span className="admin-etiqueta admin-etiqueta-neutra">você</span>}
                                            </td>
                                            <td className="admin-col-opcional">{pessoa.email}</td>
                                            <td>
                                                {pessoa.perfis.length > 0
                                                    ? pessoa.perfis.map((tipo) => <EtiquetaPerfil key={tipo} tipo={tipo} />)
                                                    : <span className="admin-etiqueta admin-etiqueta-neutra">sem perfil</span>}
                                            </td>
                                            <td className="admin-col-opcional">{pessoa.ativo ? "Ativa" : "Inativa"}</td>
                                            <td className="admin-col-acoes">
                                                <div className="admin-acoes">
                                                    <Link
                                                        to={`/admin/pessoas/${pessoa.id}`}
                                                        className="admin-botao admin-botao-secundario admin-botao-pequeno"
                                                    >
                                                        Abrir
                                                    </Link>
                                                    <button
                                                        type="button"
                                                        className="admin-botao admin-botao-perigo admin-botao-pequeno"
                                                        onClick={() => handleExcluir(pessoa)}
                                                        disabled={ehVoceMesmo || excluindoId === pessoa.id}
                                                        title={ehVoceMesmo ? "Você não pode excluir a sua própria conta." : undefined}
                                                    >
                                                        {excluindoId === pessoa.id ? "Excluindo..." : "Excluir"}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>

                        <Paginacao paginaAtual={paginaAtual} totalPaginas={totalPaginas} onMudarPagina={setPagina} />
                    </>
                )}
            </section>
        </AdminLayout>
    );
}
