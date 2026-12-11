import React from "react";
import "./ErroCampo.css";

// Mensagem de erro exibida logo abaixo do campo.
// O id casa com o aria-describedby gerado por propsCampo() do useValidacao.
export default function ErroCampo({ campo, mensagem }) {
    if (!mensagem) return null;

    return (
        <span id={`${campo}-erro`} className="campo-erro" aria-live="polite">
            {mensagem}
        </span>
    );
}
