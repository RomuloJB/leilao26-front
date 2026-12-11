import React, { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import leilaoService from "../../services/leilaoService";
import "./Leiloes.css";
import "./LeilaoDetalhes.css";
import { useAuth } from "../../context/AuthContext";
import { API_BASE_URL } from "../../api/axiosInstance";
import { formatarData, formatarValor } from "../../utils/format";
import { leilaoAgendado, statusParaExibir } from "../../utils/leilao";
import Lance from "../../components/lance/Lance";
import ListaLances from "../../components/lance/ListaLances";
import EntrarParaDarLance from "../../components/lance/EntrarParaDarLance";

const ERRO_NAO_ENCONTRADO = "nao-encontrado";
const ERRO_FALHA = "falha";

export default function LeilaoDetalhes() {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const voltarPara = location.state?.voltarPara || "/leiloes/gado";

    const [leilao, setLeilao] = useState(null);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState(null);
    const [versaoLances, setVersaoLances] = useState(0);
    const [imagemAtiva, setImagemAtiva] = useState(0);

    const { podeGerenciarLeilao, podeExcluirLeilao, podeDarLance, precisaEntrarParaDarLance } = useAuth();
    const podeEditar = podeGerenciarLeilao(leilao);
    const podeExcluir = podeExcluirLeilao(leilao);

    const carregarLeilao = useCallback(() => {
        setCarregando(true);
        setErro(null);
        leilaoService.buscarPorId(id)
            .then((response) => {
                setLeilao(response.data);
                setImagemAtiva(0);
            })
            .catch((error) => {
                setLeilao(null);
                const status = error.response?.status;
                setErro(status === 404 || status === 400 ? ERRO_NAO_ENCONTRADO : ERRO_FALHA);
            })
            .finally(() => setCarregando(false));
    }, [id]);

    useEffect(() => {
        carregarLeilao();
    }, [carregarLeilao]);

    const tituloLeilao = leilao?.titulo;
    const descricaoLeilao = leilao?.descricao;

    useEffect(() => {
        if (!tituloLeilao) return;

        const tituloAnterior = document.title;
        let meta = document.querySelector('meta[name="description"]');
        const criouMeta = !meta;
        if (criouMeta) {
            meta = document.createElement("meta");
            meta.setAttribute("name", "description");
            document.head.appendChild(meta);
        }
        const descricaoAnterior = meta.getAttribute("content");

        document.title = `${tituloLeilao} — Leilões`;
        meta.setAttribute("content", descricaoLeilao || `Detalhes do leilão ${tituloLeilao}.`);

        return () => {
            document.title = tituloAnterior;
            if (criouMeta) meta.remove();
            else meta.setAttribute("content", descricaoAnterior);
        };
    }, [tituloLeilao, descricaoLeilao]);

    const handleDelete = () => {
        const confirmar = window.confirm(
            `Tem certeza que deseja excluir o leilão "${leilao.titulo}"?`
        );
        if (!confirmar) return;

        leilaoService.excluir(id)
            .then(() => navigate(voltarPara))
            .catch((error) => {
                console.error("Erro ao excluir leilão:", error);
                if (error.response?.status === 403) alert("Você não tem permissão para excluir este leilão.");
                else alert(error.response?.data?.message || "Não foi possível excluir o leilão.");
            });
    };

    const handleLanceRegistrado = (lance) => {
        setLeilao((atual) => ({
            ...atual,
            maiorLance: lance.valorLance,
            totalLances: (atual.totalLances || 0) + 1,
        }));
        setVersaoLances((v) => v + 1);
    };

    const cabecalhoPagina = (
        <header className="leiloes-header">
            <Link to="/" className="leiloes-logo">FarmAuction</Link>
            <Link to={voltarPara} className="botao-voltar">← Voltar para leilões</Link>
        </header>
    );

    const renderEstado = (conteudo) => (
        <div className="leilao-detalhes-page">
            {cabecalhoPagina}
            <main className="leilao-detalhes-estado">{conteudo}</main>
        </div>
    );

    if (carregando) {
        return renderEstado(
            <div className="estado-pagina" role="status">
                <div className="loading-spinner" aria-hidden="true"></div>
                <p>Carregando leilão...</p>
            </div>
        );
    }

    if (erro === ERRO_NAO_ENCONTRADO) {
        return renderEstado(
            <section className="estado-vazio" aria-live="polite">
                <div className="estado-vazio-icone" aria-hidden="true">🔍</div>
                <h1>Leilão não encontrado</h1>
                <p>O leilão que você procura não existe ou foi removido.</p>
                <Link to={voltarPara} className="botao-criar">Ver leilões disponíveis</Link>
            </section>
        );
    }

    if (erro || !leilao) {
        return renderEstado(
            <section className="estado-erro" role="alert">
                <h1>Ocorreu um problema</h1>
                <p>Não foi possível carregar o leilão. Verifique sua conexão e tente novamente.</p>
                <button type="button" className="botao-criar" onClick={carregarLeilao}>
                    Tentar novamente
                </button>
            </section>
        );
    }

    const imagens = leilao.imagens || [];
    const indiceImagem = imagemAtiva < imagens.length ? imagemAtiva : 0;
    const imagemPrincipal = imagens[indiceImagem];

    return (
        <div className="leilao-detalhes-page">
            {cabecalhoPagina}

            <main className="leilao-detalhes-container">
                <section className="leilao-galeria" aria-label={`Imagens do leilão ${leilao.titulo}`}>
                    <div className="leilao-detalhes-imagem">
                        {imagemPrincipal ? (
                            <img
                                src={`${API_BASE_URL}${imagemPrincipal.url}`}
                                alt={`Imagem ${indiceImagem + 1} do leilão ${leilao.titulo}`}
                                loading="lazy"
                            />
                        ) : (
                            <span aria-hidden="true">🐄</span>
                        )}
                        <span className={`status ${statusParaExibir(leilao).toLowerCase()}`}>
                            {statusParaExibir(leilao)}
                        </span>
                    </div>

                    {imagens.length > 1 && (
                        <ul className="leilao-miniaturas">
                            {imagens.map((imagem, indice) => (
                                <li key={imagem.id}>
                                    <button
                                        type="button"
                                        className={`leilao-miniatura${indice === indiceImagem ? " ativa" : ""}`}
                                        onClick={() => setImagemAtiva(indice)}
                                        aria-pressed={indice === indiceImagem}
                                    >
                                        <img
                                            src={`${API_BASE_URL}${imagem.url}`}
                                            alt={`Imagem ${indice + 1} do leilão ${leilao.titulo}`}
                                            loading="lazy"
                                        />
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>

                <div className="leilao-detalhes-conteudo">
                    <section className="leilao-detalhes-cabecalho" aria-labelledby="leilao-titulo">
                        <h1 id="leilao-titulo">{leilao.titulo}</h1>

                        {leilao.categoriaNome && (
                            <p className="leilao-categoria">Categoria: {leilao.categoriaNome}</p>
                        )}

                        <div className="leilao-informacoes">
                            <div>
                                <span className="info-label">Início</span>
                                <strong>{formatarData(leilao.dataHoraInicio)}</strong>
                            </div>
                            <div>
                                <span className="info-label">Encerramento</span>
                                <strong>{formatarData(leilao.dataHoraFim)}</strong>
                            </div>
                        </div>
                    </section>

                    <section className="leilao-detalhes-descricao" aria-labelledby="leilao-descricao-titulo">
                        <h2 id="leilao-descricao-titulo">Descrição</h2>
                        <p className="leilao-descricao">{leilao.descricao}</p>

                        {leilao.descricaoDetalhada && (
                            <p className="leilao-descricao-detalhada">{leilao.descricaoDetalhada}</p>
                        )}

                        {leilao.observacao && (
                            <p className="leilao-observacao">Obs: {leilao.observacao}</p>
                        )}
                    </section>

                    {podeEditar && (
                        <div className="leilao-acoes">
                            <Link to={`/leiloes/${id}/editar`} state={{ voltarPara }} className="botao-detalhes">Editar leilão</Link>
                            <button
                                className="botao-excluir"
                                disabled={!podeExcluir}
                                title={podeExcluir ? undefined : "Só é possível excluir leilões encerrados ou cancelados"}
                                onClick={handleDelete}
                            >
                                Excluir leilão
                            </button>
                        </div>
                    )}

                    <aside className="leilao-detalhes-negocio" aria-label="Valores e lances">
                        <div className="leilao-valores">
                            <div>
                                <span>Lance mínimo</span>
                                <strong>{formatarValor(leilao.lanceMinimo)}</strong>
                            </div>
                            <div>
                                <span>Incremento</span>
                                <strong>{formatarValor(leilao.valorIncremento)}</strong>
                            </div>
                            <div>
                                <span>Lance atual</span>
                                <strong>
                                    {leilao.maiorLance != null ? formatarValor(leilao.maiorLance) : "Nenhum lance"}
                                </strong>
                            </div>
                        </div>

                        {leilaoAgendado(leilao) && (
                            <p className="leilao-aviso-lance">
                                Os lances abrem em {formatarData(leilao.dataHoraInicio)}.
                            </p>
                        )}

                        {podeDarLance(leilao) && (
                            <div className="leilao-acoes">
                                <Lance leilao={leilao} onLanceRegistrado={handleLanceRegistrado} />
                            </div>
                        )}

                        {precisaEntrarParaDarLance(leilao) && (
                            <div className="leilao-acoes">
                                <EntrarParaDarLance />
                            </div>
                        )}

                        <ListaLances
                            leilaoId={leilao.id}
                            totalLances={leilao.totalLances}
                            atualizacao={versaoLances}
                        />
                    </aside>
                </div>
            </main>
        </div>
    );
}
