import React, { useEffect, useState } from "react";
import lanceService from "../../services/lanceService";
import { formatarData, formatarValor } from "../../utils/format";
import { useAuth } from "../../context/AuthContext";
import "./Lance.css";

export default function ListaLances({ leilaoId, totalLances = 0, atualizacao = 0 }) {
    const { usuario } = useAuth();
    const [lances, setLances] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    useEffect(() => {
        setCarregando(true);
        setErro("");
        lanceService.buscarRecentesPorLeilao(leilaoId)
            .then((response) => setLances(response.data))
            .catch((error) => {
                console.error("Erro ao buscar lances:", error);
                setErro("Não foi possível carregar os lances.");
            })
            .finally(() => setCarregando(false));
    }, [leilaoId, atualizacao]);

    if (carregando) return <p className="lista-lances-estado">Carregando lances...</p>;
    if (erro) return <p className="lista-lances-estado lista-lances-erro">{erro}</p>;

    const idMaiorLance = lances.reduce(
        (maior, lance) => (!maior || lance.valorLance >= maior.valorLance ? lance : maior),
        null
    )?.id;

    return (
        <section className="lista-lances" aria-labelledby="lista-lances-titulo">
            <h3 id="lista-lances-titulo">Últimos lances</h3>

            {totalLances > lances.length && (
                <p className="lista-lances-resumo">
                    Mostrando os {lances.length} mais recentes de {totalLances} lances.
                </p>
            )}

            {lances.length === 0 ? (
                <p className="lista-lances-estado">Este leilão ainda não recebeu lances.</p>
            ) : (
                <ol>
                    {lances.map((lance) => {
                        const meu = lance.pessoaId === usuario?.id;
                        return (
                            <li
                                key={lance.id}
                                className={`lista-lances-item${lance.id === idMaiorLance ? " vencedor" : ""}${meu ? " meu" : ""}`}
                            >
                                <div>
                                    <strong>{formatarValor(lance.valorLance)}</strong>
                                    <span className="lista-lances-autor">
                                        {meu ? "Você" : lance.pessoaUsername}
                                    </span>
                                </div>
                                <span className="lista-lances-data">{formatarData(lance.dataHora)}</span>
                            </li>
                        );
                    })}
                </ol>
            )}
        </section>
    );
}
