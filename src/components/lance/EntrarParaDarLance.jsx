import React from "react";
import { Link, useLocation } from "react-router-dom";
import "./Lance.css";

/**
 * Mostrado no lugar do botão "Dar lance" pra quem não está logado.
 * Leva pro login guardando a página atual, pra voltar pra ela depois de entrar.
 */
export default function EntrarParaDarLance() {
    const location = useLocation();

    return (
        <Link to="/login" state={{ from: location.pathname }} className="botao-lance">
            Entre para dar lance
        </Link>
    );
}
