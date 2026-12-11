import { useEffect, useRef, useState } from "react";
import AdminLayout from "../../components/admin/AdminLayout";
import { Alerta, Carregando, EstadoVazio } from "../../components/admin/EstadosAdmin";
import ErroCampo from "../../components/form/ErroCampo";
import useValidacao from "../../hooks/useValidacao";
import categoriaService from "../../services/categoriaService";
import { mensagemDoErro } from "../../utils/erros";
import { obrigatorio, validarTamanho } from "../../utils/validacoes";
import "./AdminCategorias.css";

const ICONES_SUGERIDOS = ["🐄", "🐎", "🐑", "🐖", "🐐", "🐓", "🐇", "🌾"];
const FORM_VAZIO = { nome: "", observacao: "", icone: "" };

const validarCategoria = (v) => ({
    nome:
        obrigatorio(v.nome, "Informe o nome da categoria.") ||
        validarTamanho(v.nome, { max: 100, rotulo: "O nome" }),
    observacao: validarTamanho(v.observacao, { max: 255, rotulo: "A descrição" }),
    icone: validarTamanho(v.icone, { max: 10, rotulo: "O ícone" }),
});

export default function AdminCategorias() {
    const [categorias, setCategorias] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [erroCarregamento, setErroCarregamento] = useState("");
    const [salvando, setSalvando] = useState(false);
    const [excluindoId, setExcluindoId] = useState(null);
    const [erro, setErro] = useState("");
    const [sucesso, setSucesso] = useState("");
    const [form, setForm] = useState(FORM_VAZIO);
    const [editando, setEditando] = useState(null);
    const [versaoForm, setVersaoForm] = useState(0);
    const formRef = useRef(null);

    useEffect(() => {
        categoriaService.buscarTodos()
            .then((res) => setCategorias(res.data))
            .catch((error) => setErroCarregamento(mensagemDoErro(error, "Não foi possível carregar as categorias.")))
            .finally(() => setCarregando(false));
    }, []);

    function limparMensagens() {
        setErro("");
        setSucesso("");
    }

    function reiniciarForm(valores = FORM_VAZIO, categoria = null) {
        setForm(valores);
        setEditando(categoria);
        setVersaoForm((v) => v + 1);
    }

    function handleChange(evento) {
        const { name, value } = evento.target;
        setForm((atual) => ({ ...atual, [name]: value }));
    }

    function handleEditar(categoria) {
        limparMensagens();
        reiniciarForm(
            { nome: categoria.nome || "", observacao: categoria.observacao || "", icone: categoria.icone || "" },
            categoria
        );
        formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function handleCancelarEdicao() {
        limparMensagens();
        reiniciarForm();
    }

    async function salvar(validarTudo) {
        limparMensagens();
        if (!validarTudo()) return;

        const dados = {
            nome: form.nome.trim(),
            observacao: form.observacao.trim(),
            icone: form.icone.trim() || "📦",
        };

        setSalvando(true);
        try {
            if (editando) {
                const { data } = await categoriaService.atualizar(editando.id, dados);
                setCategorias((atuais) => atuais.map((c) => (c.id === data.id ? data : c)));
                setSucesso(`Categoria "${data.nome}" atualizada.`);
            } else {
                const { data } = await categoriaService.criar(dados);
                setCategorias((atuais) => [...atuais, data]);
                setSucesso(`Categoria "${data.nome}" criada.`);
            }
            reiniciarForm();
        } catch (error) {
            setErro(mensagemDoErro(error, "Não foi possível salvar a categoria."));
        } finally {
            setSalvando(false);
        }
    }

    async function handleExcluir(categoria) {
        if (!window.confirm(`Excluir a categoria "${categoria.nome}"?`)) return;

        limparMensagens();
        setExcluindoId(categoria.id);
        try {
            await categoriaService.excluir(categoria.id);
            setCategorias((atuais) => atuais.filter((c) => c.id !== categoria.id));
            if (editando?.id === categoria.id) reiniciarForm();
            setSucesso(`Categoria "${categoria.nome}" excluída.`);
        } catch (error) {
            setErro(mensagemDoErro(error, "Não foi possível excluir a categoria."));
        } finally {
            setExcluindoId(null);
        }
    }

    return (
        <AdminLayout titulo="Categorias de leilões" subtitulo="As categorias aparecem automaticamente na página inicial.">
            <Alerta tipo="erro">{erro}</Alerta>
            <Alerta tipo="sucesso">{sucesso}</Alerta>

            <section className="admin-cartao" ref={formRef}>
                <h2>{editando ? `Editar categoria "${editando.nome}"` : "Nova categoria"}</h2>
                <FormularioCategoria
                    key={versaoForm}
                    form={form}
                    salvando={salvando}
                    editando={Boolean(editando)}
                    onChange={handleChange}
                    onEscolherIcone={(icone) => setForm((atual) => ({ ...atual, icone }))}
                    onSalvar={salvar}
                    onCancelar={handleCancelarEdicao}
                />
            </section>

            <section className="admin-cartao">
                <h2>Categorias existentes</h2>

                {carregando && <Carregando texto="Carregando categorias..." />}

                {!carregando && erroCarregamento && (
                    <EstadoVazio titulo="Ocorreu um problema">{erroCarregamento}</EstadoVazio>
                )}

                {!carregando && !erroCarregamento && categorias.length === 0 && (
                    <EstadoVazio titulo="Nenhuma categoria cadastrada">Use o formulário acima para criar a primeira.</EstadoVazio>
                )}

                {!carregando && !erroCarregamento && categorias.length > 0 && (
                    <ul className="admin-lista">
                        {categorias.map((categoria) => (
                            <li key={categoria.id} className="admin-lista-item">
                                <div className="admin-categoria-resumo">
                                    <span className="admin-categoria-icone" aria-hidden="true">{categoria.icone || "📦"}</span>
                                    <div>
                                        <strong className="admin-categoria-nome">{categoria.nome}</strong>
                                        {categoria.observacao && <p className="admin-ajuda">{categoria.observacao}</p>}
                                    </div>
                                </div>
                                <div className="admin-acoes">
                                    <button type="button" className="admin-botao admin-botao-secundario admin-botao-pequeno"
                                        onClick={() => handleEditar(categoria)} disabled={salvando || excluindoId !== null}>
                                        Editar
                                    </button>
                                    <button type="button" className="admin-botao admin-botao-perigo admin-botao-pequeno"
                                        onClick={() => handleExcluir(categoria)} disabled={salvando || excluindoId !== null}>
                                        {excluindoId === categoria.id ? "Excluindo..." : "Excluir"}
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </section>
        </AdminLayout>
    );
}

function FormularioCategoria({ form, salvando, editando, onChange, onEscolherIcone, onSalvar, onCancelar }) {
    const { erroDo, tocar, propsCampo, validarTudo } = useValidacao(form, validarCategoria);

    function handleChange(evento) {
        onChange(evento);
        tocar(evento.target.name);
    }

    function handleSubmit(evento) {
        evento.preventDefault();
        onSalvar(validarTudo);
    }

    return (
        <form className="admin-form" onSubmit={handleSubmit} noValidate>
            <div className="admin-campo">
                <label htmlFor="nome">Nome *</label>
                <input id="nome" name="nome" value={form.nome} onChange={handleChange} placeholder="Ex.: Suínos"
                    disabled={salvando} {...propsCampo("nome")} />
                <ErroCampo campo="nome" mensagem={erroDo("nome")} />
            </div>

            <div className="admin-campo">
                <label htmlFor="observacao">Descrição</label>
                <input id="observacao" name="observacao" value={form.observacao} onChange={handleChange}
                    placeholder="Ex.: Leilões de suínos de corte." disabled={salvando} {...propsCampo("observacao")} />
                <ErroCampo campo="observacao" mensagem={erroDo("observacao")} />
            </div>

            <div className="admin-campo">
                <label htmlFor="icone">Ícone (emoji)</label>
                <input id="icone" name="icone" value={form.icone} onChange={handleChange} placeholder="🐖"
                    disabled={salvando} {...propsCampo("icone")} />
                <ErroCampo campo="icone" mensagem={erroDo("icone")} />
                <div className="icones-sugeridos">
                    {ICONES_SUGERIDOS.map((icone) => (
                        <button type="button" key={icone} className="icone-sugerido" disabled={salvando}
                            onClick={() => { onEscolherIcone(icone); tocar("icone"); }}>
                            {icone}
                        </button>
                    ))}
                </div>
            </div>

            <div className="admin-acoes">
                <button type="submit" className="admin-botao admin-botao-primario" disabled={salvando}>
                    {salvando ? "Salvando..." : editando ? "Salvar alterações" : "Criar categoria"}
                </button>
                {editando && (
                    <button type="button" className="admin-botao admin-botao-secundario" onClick={onCancelar} disabled={salvando}>
                        Cancelar edição
                    </button>
                )}
            </div>
        </form>
    );
}
