import { useEffect, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import AdminLayout from "../../components/admin/AdminLayout";
import { Alerta, Carregando, EstadoVazio, EtiquetaPerfil } from "../../components/admin/EstadosAdmin";
import { useAuth } from "../../context/AuthContext";
import pessoaService from "../../services/pessoaService";
import { mensagemDoErro } from "../../utils/erros";
import AbaDadosPessoa from "./pessoa/AbaDadosPessoa";
import AbaPerfisPessoa from "./pessoa/AbaPerfisPessoa";

const ABAS = [
    { id: "dados", rotulo: "Dados" },
    { id: "perfis", rotulo: "Perfis" },
];

export default function AdminPessoaDetalhe() {
    const { id } = useParams();
    const location = useLocation();
    const { usuario } = useAuth();
    const [pessoa, setPessoa] = useState(null);
    const [carregando, setCarregando] = useState(true);
    const [erroCarregamento, setErroCarregamento] = useState("");
    const [aba, setAba] = useState("dados");
    const [aviso] = useState(location.state?.mensagem || "");

    const ehProprioUsuario = usuario != null && String(usuario.id) === String(id);

    useEffect(() => {
        setCarregando(true);
        setErroCarregamento("");
        pessoaService.buscarPorId(id)
            .then((res) => setPessoa(res.data))
            .catch((error) => setErroCarregamento(mensagemDoErro(error, "Não foi possível carregar a pessoa.")))
            .finally(() => setCarregando(false));
    }, [id]);

    return (
        <AdminLayout
            titulo={pessoa ? pessoa.username : "Pessoa"}
            subtitulo={pessoa ? pessoa.email : undefined}
            voltarPara="/admin/pessoas"
            voltarTexto="← Pessoas"
        >
            <Alerta tipo="sucesso">{aviso}</Alerta>

            {carregando && <Carregando texto="Carregando pessoa..." />}

            {!carregando && erroCarregamento && (
                <EstadoVazio titulo="Não foi possível abrir esta pessoa">{erroCarregamento}</EstadoVazio>
            )}

            {!carregando && pessoa && (
                <section className="admin-cartao">
                    <p className="admin-etiquetas">
                        {pessoa.perfis.map((tipo) => <EtiquetaPerfil key={tipo} tipo={tipo} />)}
                        {!pessoa.ativo && <span className="admin-etiqueta admin-etiqueta-neutra">inativa</span>}
                    </p>

                    <div className="admin-abas" role="tablist">
                        {ABAS.map((item) => (
                            <button
                                key={item.id}
                                type="button"
                                role="tab"
                                aria-selected={aba === item.id}
                                className={`admin-aba ${aba === item.id ? "ativa" : ""}`}
                                onClick={() => setAba(item.id)}
                            >
                                {item.rotulo}
                            </button>
                        ))}
                    </div>

                    {aba === "dados" && (
                        <AbaDadosPessoa
                            pessoa={pessoa}
                            ehProprioUsuario={ehProprioUsuario}
                            onAtualizada={setPessoa}
                        />
                    )}

                    {aba === "perfis" && (
                        <AbaPerfisPessoa
                            pessoa={pessoa}
                            ehProprioUsuario={ehProprioUsuario}
                            onPerfisAlterados={(perfis) => setPessoa((atual) => ({ ...atual, perfis }))}
                        />
                    )}
                </section>
            )}
        </AdminLayout>
    );
}
