import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { API_BASE_URL } from "../../api/axiosInstance";
import categoriaService from "../../services/categoriaService";
import leilaoService from "../../services/leilaoService";
import imagemService from "../../services/imagemService";
import { useAuth } from "../../context/AuthContext";
import InputMoeda from "../InputMoeda";
import ErroCampo from "../form/ErroCampo";
import useValidacao from "../../hooks/useValidacao";
import { obrigatorio, validarTamanho, validarImagens, TEXTO_MAX } from "../../utils/validacoes";
import "./NovoLeilao.css";

const TOLERANCIA_MS = 60 * 1000;

const STATUS_LEILAO = [
    { valor: "ABERTO", rotulo: "Aberto" },
    { valor: "EM_ANALISE", rotulo: "Em análise" },
    { valor: "ENCERRADO", rotulo: "Encerrado" },
    { valor: "CANCELADO", rotulo: "Cancelado" },
];
const STATUS_EM_ANDAMENTO = ["ABERTO", "EM_ANALISE"];
const STATUS_FINALIZADOS = ["ENCERRADO", "CANCELADO"];

function opcoesDeStatus(statusAtual, admin) {
    if (admin) return STATUS_LEILAO;
    return STATUS_LEILAO.filter((opcao) =>
        opcao.valor === statusAtual ||
        (STATUS_EM_ANDAMENTO.includes(statusAtual) && STATUS_FINALIZADOS.includes(opcao.valor))
    );
}

function validarValor(valor, rotulo) {
    if (valor === "" || valor == null) return `Informe o ${rotulo}.`;
    if (Number(valor) <= 0) return `O ${rotulo} deve ser maior que zero.`;
    return null;
}

function validarLeilao(v, modoEdicao) {
    let erroInicio = obrigatorio(v.dataHoraInicio, "Informe a data e hora de início.");
    if (!erroInicio && !modoEdicao && new Date(v.dataHoraInicio) < new Date(Date.now() - TOLERANCIA_MS)) {
        erroInicio = "A data de início não pode estar no passado.";
    }

    let erroFim = obrigatorio(v.dataHoraFim, "Informe a data e hora de encerramento.");
    if (!erroFim && v.dataHoraInicio && new Date(v.dataHoraFim) <= new Date(v.dataHoraInicio)) {
        erroFim = "O encerramento deve ser depois do início.";
    }

    return {
        titulo:
            obrigatorio(v.titulo, "Informe o título do leilão.") ||
            validarTamanho(v.titulo, { min: 3, max: 100, rotulo: "O título" }),
        descricao:
            obrigatorio(v.descricao, "Informe uma descrição.") ||
            validarTamanho(v.descricao, { min: 10, max: TEXTO_MAX, rotulo: "A descrição" }),
        descricaoDetalhada: validarTamanho(v.descricaoDetalhada, { max: TEXTO_MAX, rotulo: "A descrição detalhada" }),
        categoriaId: obrigatorio(v.categoriaId, "Selecione uma categoria."),
        dataHoraInicio: erroInicio,
        dataHoraFim: erroFim,
        lanceMinimo: validarValor(v.lanceMinimo, "lance mínimo"),
        valorIncremento: validarValor(v.valorIncremento, "incremento mínimo"),
        observacao: validarTamanho(v.observacao, { max: TEXTO_MAX, rotulo: "A observação" }),
        imagens: validarImagens(v.imagens),
    };
}

export default function NovoLeilao() {
    const { id } = useParams();
    const modoEdicao = Boolean(id);
    const navigate = useNavigate();
    const location = useLocation();
    const voltarPara = location.state?.voltarPara;
    const destinoCancelar = modoEdicao ? `/leiloes/${id}` : "/leiloes/gado";
    const { podeGerenciarLeilao, recarregarPerfis, isAdmin } = useAuth();
    const [statusOriginal, setStatusOriginal] = useState("ABERTO");
    const [possuiLances, setPossuiLances] = useState(false);
    const [fimOriginal, setFimOriginal] = useState("");

    const [categorias, setCategorias] = useState([]);
    const [carregandoCategorias, setCarregandoCategorias] = useState(true);
    const [carregandoLeilao, setCarregandoLeilao] = useState(modoEdicao);
    const [salvando, setSalvando] = useState(false);
    const [erro, setErro] = useState("");

    const [form, setForm] = useState({
        titulo: "",
        descricao: "",
        descricaoDetalhada: "",
        dataHoraInicio: "",
        dataHoraFim: "",
        status: "ABERTO",
        observacao: "",
        valorIncremento: "",
        lanceMinimo: "",
        categoriaId: "",
    });

    const [imagensExistentes, setImagensExistentes] = useState([]);
    const [novasImagens, setNovasImagens] = useState([]);

    const { erroDo, tocar, propsCampo, validarTudo } = useValidacao(
        { ...form, imagens: novasImagens },
        (valores) => validarLeilao(valores, modoEdicao)
    );

    useEffect(() => {
        categoriaService.buscarTodos()
            .then((response) => setCategorias(response.data))
            .catch((error) => {
                console.error("Erro ao buscar categorias:", error);
                setErro("Não foi possível carregar as categorias.");
            })
            .finally(() => setCarregandoCategorias(false));
    }, []);

    useEffect(() => {
        if (!modoEdicao) return;

        leilaoService.buscarPorId(id)
            .then((response) => {
                const leilao = response.data;

                if (!podeGerenciarLeilao(leilao)) {
                    setErro("Você não tem permissão para editar este leilão.");
                    return;
                }

                setForm({
                    titulo: leilao.titulo || "",
                    descricao: leilao.descricao || "",
                    descricaoDetalhada: leilao.descricaoDetalhada || "",
                    dataHoraInicio: leilao.dataHoraInicio?.slice(0, 16) || "",
                    dataHoraFim: leilao.dataHoraFim?.slice(0, 16) || "",
                    status: leilao.status || "ABERTO",
                    observacao: leilao.observacao || "",
                    valorIncremento: leilao.valorIncremento ?? "",
                    lanceMinimo: leilao.lanceMinimo ?? "",
                    categoriaId: leilao.categoriaId ?? "",
                });
                setStatusOriginal(leilao.status || "ABERTO");
                setPossuiLances((leilao.totalLances || 0) > 0);
                setFimOriginal(leilao.dataHoraFim?.slice(0, 16) || "");
                setImagensExistentes(leilao.imagens || []);
            })
            .catch((error) => {
                console.error("Erro ao buscar leilão:", error);
                setErro("Não foi possível carregar o leilão.");
            })
            .finally(() => setCarregandoLeilao(false));
    }, [id, modoEdicao, podeGerenciarLeilao]);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setForm((formAnterior) => ({ ...formAnterior, [name]: value }));
        tocar(name);
    };

    const handleNovasImagens = (event) => {
        setNovasImagens(Array.from(event.target.files));
        tocar("imagens");
    };

    const handleExcluirImagemExistente = (imagemId) => {
        if (!window.confirm("Excluir esta imagem?")) return;

        imagemService.excluir(imagemId)
            .then(() => setImagensExistentes((atuais) => atuais.filter((img) => img.id !== imagemId)))
            .catch(() => alert("Não foi possível excluir a imagem."));
    };

    const vaiReabrir = modoEdicao
        && statusOriginal === "ENCERRADO"
        && form.status === "ENCERRADO"
        && form.dataHoraFim !== fimOriginal
        && new Date(form.dataHoraFim) > new Date();

    const paraPayload = () => ({
        titulo: form.titulo,
        descricao: form.descricao,
        descricaoDetalhada: form.descricaoDetalhada,
        dataHoraInicio: form.dataHoraInicio,
        dataHoraFim: form.dataHoraFim,
        ...(modoEdicao ? { status: form.status } : {}),
        observacao: form.observacao,
        valorIncremento: Number(form.valorIncremento),
        lanceMinimo: Number(form.lanceMinimo),
        categoriaId: Number(form.categoriaId),
    });

    const enviarNovasImagens = async (leilaoId) => {
        for (const arquivo of novasImagens) {
            const dados = new FormData();
            dados.append("arquivo", arquivo);
            dados.append("leilaoId", leilaoId);
            try {
                await imagemService.upload(dados);
            } catch (error) {
                console.error("Erro ao enviar imagem:", error);
            }
        }
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (salvando) return;

        setErro("");

        if (!validarTudo()) return;

        setSalvando(true);

        try {
            let leilaoId = id;

            if (modoEdicao) {
                await leilaoService.atualizar(id, paraPayload());
            } else {
                const resultado = await leilaoService.criar(paraPayload());
                leilaoId = resultado.data.id;

                try {
                    await recarregarPerfis();
                } catch (error) {
                    console.error("Erro ao atualizar perfil do usuário:", error);
                }
            }

            if (novasImagens.length > 0) {
                await enviarNovasImagens(leilaoId);
            }

            alert(modoEdicao ? "Leilão atualizado com sucesso!" : "Leilão criado com sucesso!");
            navigate(`/leiloes/${leilaoId}`, { state: { voltarPara } });
        } catch (error) {
            console.error("Erro ao salvar leilão:", error);

            if (error.response?.status === 403) {
                setErro("Você não tem permissão para editar este leilão.");
            } else {
                setErro(
                    error.response?.data?.message ||
                    (modoEdicao
                        ? "Não foi possível salvar as alterações. Verifique os dados e tente novamente."
                        : "Não foi possível criar o leilão. Verifique os dados e tente novamente.")
                );
            }
        } finally {
            setSalvando(false);
        }
    };

    if (modoEdicao && carregandoLeilao) {
        return (
            <div className="novo-leilao-page">
                <header className="novo-leilao-header">
                    <Link to="/" className="novo-leilao-logo">FarmAuction</Link>
                    <Link to={voltarPara || "/leiloes/gado"} className="novo-leilao-voltar">← Voltar para leilões</Link>
                </header>
                <main className="novo-leilao-container">
                    <p>Carregando dados do leilão...</p>
                </main>
            </div>
        );
    }

    return (
        <div className="novo-leilao-page">
            <header className="novo-leilao-header">
                <Link to="/" className="novo-leilao-logo">FarmAuction</Link>
                <Link to={voltarPara || "/leiloes/gado"} className="novo-leilao-voltar">← Voltar para leilões</Link>
            </header>

            <main className="novo-leilao-container">
                <div className="novo-leilao-titulo">
                    <p>{modoEdicao ? "Edição" : "Novo cadastro"}</p>
                    <h1>{modoEdicao ? "Editar leilão" : "Criar novo leilão"}</h1>
                    <span>
                        {modoEdicao
                            ? "Atualize as informações do leilão e gerencie as fotos."
                            : "Preencha as informações para cadastrar um novo leilão de animais."}
                    </span>
                </div>

                <form className="novo-leilao-form" onSubmit={handleSubmit} noValidate>
                    {erro && <div className="mensagem-erro">{erro}</div>}

                    <section className="form-secao">
                        <h2>Informações do leilão</h2>
                        <div className="form-grid">
                            <div className="form-grupo form-grupo-completo">
                                <label htmlFor="titulo">Título *</label>
                                <input id="titulo" name="titulo" value={form.titulo} onChange={handleChange} placeholder="Ex.: Leilão de Gado Nelore" {...propsCampo("titulo")} />
                                <ErroCampo campo="titulo" mensagem={erroDo("titulo")} />
                            </div>

                            <div className="form-grupo form-grupo-completo">
                                <label htmlFor="descricao">Descrição resumida *</label>
                                <textarea id="descricao" name="descricao" value={form.descricao} onChange={handleChange} rows="3" {...propsCampo("descricao")} />
                                <ErroCampo campo="descricao" mensagem={erroDo("descricao")} />
                            </div>

                            <div className="form-grupo form-grupo-completo">
                                <label htmlFor="descricaoDetalhada">Descrição detalhada</label>
                                <textarea id="descricaoDetalhada" name="descricaoDetalhada" value={form.descricaoDetalhada} onChange={handleChange} rows="5" {...propsCampo("descricaoDetalhada")} />
                                <ErroCampo campo="descricaoDetalhada" mensagem={erroDo("descricaoDetalhada")} />
                            </div>

                            <div className="form-grupo">
                                <label htmlFor="categoriaId">Categoria *</label>
                                <select id="categoriaId" name="categoriaId" value={form.categoriaId} onChange={handleChange} disabled={carregandoCategorias} {...propsCampo("categoriaId")}>
                                    <option value="">{carregandoCategorias ? "Carregando categorias..." : "Selecione uma categoria"}</option>
                                    {categorias.map((categoria) => (
                                        <option key={categoria.id} value={categoria.id}>{categoria.nome}</option>
                                    ))}
                                </select>
                                <ErroCampo campo="categoriaId" mensagem={erroDo("categoriaId")} />
                            </div>

                            {modoEdicao && (
                                <div className="form-grupo">
                                    <label htmlFor="status">Status</label>
                                    <select id="status" name="status" value={form.status} onChange={handleChange}>
                                        {opcoesDeStatus(statusOriginal, isAdmin).map((opcao) => (
                                            <option key={opcao.valor} value={opcao.valor}>{opcao.rotulo}</option>
                                        ))}
                                    </select>
                                </div>
                            )}
                        </div>
                    </section>

                    <section className="form-secao">
                        <h2>Período do leilão</h2>
                        <div className="form-grid">
                            <div className="form-grupo">
                                <label htmlFor="dataHoraInicio">Data e hora de início *</label>
                                <input id="dataHoraInicio" type="datetime-local" name="dataHoraInicio" value={form.dataHoraInicio} onChange={handleChange} {...propsCampo("dataHoraInicio")} />
                                <ErroCampo campo="dataHoraInicio" mensagem={erroDo("dataHoraInicio")} />
                            </div>
                            <div className="form-grupo">
                                <label htmlFor="dataHoraFim">Data e hora de encerramento *</label>
                                <input id="dataHoraFim" type="datetime-local" name="dataHoraFim" value={form.dataHoraFim} onChange={handleChange} {...propsCampo("dataHoraFim")} />
                                <ErroCampo campo="dataHoraFim" mensagem={erroDo("dataHoraFim")} />
                            </div>
                        </div>
                        {vaiReabrir && (
                            <p className="form-aviso">
                                O novo encerramento está no futuro: ao salvar, o leilão será reaberto.
                            </p>
                        )}
                    </section>

                    <section className="form-secao">
                        <h2>Valores</h2>
                        {possuiLances && (
                            <p className="form-aviso">
                                Este leilão já recebeu lances: o lance mínimo e o incremento não podem mais ser alterados.
                                As datas continuam editáveis, por exemplo para prorrogar o encerramento.
                            </p>
                        )}
                        <div className="form-grid">
                            <div className="form-grupo">
                                <label htmlFor="lanceMinimo">Lance mínimo *</label>
                                <InputMoeda id="lanceMinimo" name="lanceMinimo" value={form.lanceMinimo} onChange={handleChange} disabled={possuiLances} {...propsCampo("lanceMinimo")} />
                                <ErroCampo campo="lanceMinimo" mensagem={erroDo("lanceMinimo")} />
                            </div>
                            <div className="form-grupo">
                                <label htmlFor="valorIncremento">Incremento mínimo *</label>
                                <InputMoeda id="valorIncremento" name="valorIncremento" value={form.valorIncremento} onChange={handleChange} disabled={possuiLances} {...propsCampo("valorIncremento")} />
                                <ErroCampo campo="valorIncremento" mensagem={erroDo("valorIncremento")} />
                            </div>
                        </div>
                    </section>

                    <section className="form-secao">
                        <h2>Informações adicionais</h2>
                        <div className="form-grupo">
                            <label htmlFor="observacao">Observações</label>
                            <textarea id="observacao" name="observacao" value={form.observacao} onChange={handleChange} rows="4" {...propsCampo("observacao")} />
                            <ErroCampo campo="observacao" mensagem={erroDo("observacao")} />
                        </div>
                    </section>

                    <section className="form-secao">
                        <h2>Imagens</h2>

                        {modoEdicao && imagensExistentes.length > 0 && (
                            <div className="imagens-atuais">
                                {imagensExistentes.map((imagem) => (
                                    <div className="imagem-atual" key={imagem.id}>
                                        <img src={`${API_BASE_URL}${imagem.url}`} alt="Foto do leilão" />
                                        <button type="button" onClick={() => handleExcluirImagemExistente(imagem.id)}>
                                            Remover
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div className="form-grupo form-grupo-completo">
                            <label htmlFor="imagens">{modoEdicao ? "Adicionar novas fotos" : "Fotos do leilão"}</label>
                            <input id="imagens" type="file" accept="image/*" multiple onChange={handleNovasImagens} {...propsCampo("imagens")} />
                            {novasImagens.length > 0 && !erroDo("imagens") && <span>{novasImagens.length} imagem(ns) selecionada(s)</span>}
                            <ErroCampo campo="imagens" mensagem={erroDo("imagens")} />
                        </div>
                    </section>

                    <div className="form-acoes">
                        <Link to={destinoCancelar} state={{ voltarPara }} className="botao-cancelar">Cancelar</Link>
                        <button type="submit" className="botao-salvar" disabled={salvando || carregandoCategorias}>
                            {salvando
                                ? (modoEdicao ? "Salvando alterações..." : "Criando leilão...")
                                : (modoEdicao ? "Salvar alterações" : "Criar leilão")}
                        </button>
                    </div>
                </form>
            </main>
        </div>
    );
}