import React from "react";
import "./Paginacao.css";

// Gera a lista de botões: sempre mostra a primeira, a última e as vizinhas da atual.
// Ex.: total 10, atual 5 -> [1, "...", 4, 5, 6, "...", 10]
function gerarPaginas(paginaAtual, totalPaginas) {
    if (totalPaginas <= 7) {
        return Array.from({ length: totalPaginas }, (_, i) => i + 1);
    }

    const paginas = [1];
    const inicio = Math.max(2, paginaAtual - 1);
    const fim = Math.min(totalPaginas - 1, paginaAtual + 1);

    if (inicio > 2) paginas.push("...");
    for (let p = inicio; p <= fim; p++) paginas.push(p);
    if (fim < totalPaginas - 1) paginas.push("...");

    paginas.push(totalPaginas);
    return paginas;
}

// Uso:
//   <Paginacao paginaAtual={pagina} totalPaginas={total} onMudarPagina={setPagina} />
export default function Paginacao({ paginaAtual, totalPaginas, onMudarPagina }) {
    if (totalPaginas <= 1) return null;

    const irPara = (pagina) => {
        if (pagina < 1 || pagina > totalPaginas || pagina === paginaAtual) return;
        onMudarPagina(pagina);
    };

    return (
        <nav className="paginacao" aria-label="Paginação">
            <button
                type="button"
                className="paginacao-botao"
                onClick={() => irPara(paginaAtual - 1)}
                disabled={paginaAtual === 1}
            >
                ← Anterior
            </button>

            <div className="paginacao-numeros">
                {gerarPaginas(paginaAtual, totalPaginas).map((pagina, indice) =>
                    pagina === "..." ? (
                        <span key={`reticencias-${indice}`} className="paginacao-reticencias">
                            …
                        </span>
                    ) : (
                        <button
                            type="button"
                            key={pagina}
                            className={`paginacao-numero ${pagina === paginaAtual ? "ativa" : ""}`}
                            onClick={() => irPara(pagina)}
                            aria-current={pagina === paginaAtual ? "page" : undefined}
                        >
                            {pagina}
                        </button>
                    )
                )}
            </div>

            <button
                type="button"
                className="paginacao-botao"
                onClick={() => irPara(paginaAtual + 1)}
                disabled={paginaAtual === totalPaginas}
            >
                Próxima →
            </button>
        </nav>
    );
}
