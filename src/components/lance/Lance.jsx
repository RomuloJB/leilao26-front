import React, { useState } from "react";
import LanceModal from "./LanceModal";
import "./Lance.css";

export default function Lance({ leilao, onLanceRegistrado, className = "" }) {
    const [aberto, setAberto] = useState(false);

    const handleSucesso = (lance) => {
        setAberto(false);
        onLanceRegistrado?.(lance);
    };

    return (
        <>
            <button
                type="button"
                className={`botao-lance ${className}`.trim()}
                onClick={() => setAberto(true)}
            >
                Dar lance
            </button>

            {aberto && (
                <LanceModal
                    leilao={leilao}
                    onFechar={() => setAberto(false)}
                    onSucesso={handleSucesso}
                />
            )}
        </>
    );
}
