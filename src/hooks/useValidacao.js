import { useState } from "react";
import { limparErros } from "../utils/validacoes";

export default function useValidacao(valores, validar) {
    const [tocados, setTocados] = useState({});
    const [tentouEnviar, setTentouEnviar] = useState(false);

    const erros = limparErros(validar(valores));

    const deveMostrar = (campo) => Boolean(erros[campo] && (tentouEnviar || tocados[campo]));

    const tocar = (campo) =>
        setTocados((atuais) => (atuais[campo] ? atuais : { ...atuais, [campo]: true }));

    const erroDo = (campo) => (deveMostrar(campo) ? erros[campo] : null);

    const propsCampo = (campo, classeBase = "") => {
        const invalido = deveMostrar(campo);
        return {
            className: [classeBase, invalido ? "campo-invalido" : ""].filter(Boolean).join(" "),
            onBlur: () => tocar(campo),
            "aria-invalid": invalido || undefined,
            "aria-describedby": invalido ? `${campo}-erro` : undefined,
        };
    };

    const validarTudo = () => {
        setTentouEnviar(true);
        const primeiroInvalido = Object.keys(erros)[0];
        if (primeiroInvalido) {
            document.getElementById(primeiroInvalido)?.focus();
            return false;
        }
        return true;
    };

    return { erros, erroDo, tocar, propsCampo, validarTudo };
}
