import { useState } from "react";
import { limparErros } from "../utils/validacoes";

// Validação em tempo real para formulários.
//
//   const validar = (v) => ({ email: validarEmail(v.email), ... });
//   const { erroDo, tocar, propsCampo, validarTudo } = useValidacao({ email }, validar);
//
// - O erro de um campo aparece assim que o usuário começa a digitar nele (tocar no onChange)
//   ou quando sai dele (onBlur), e some sozinho quando o valor fica válido.
// - Campos ainda não tocados não mostram erro, pra não abrir a tela toda vermelha.
// - validarTudo() no submit mostra todos os erros, foca o primeiro campo inválido
//   e devolve false se o formulário não puder ser enviado.
//
// Os ids dos inputs precisam ser iguais aos nomes dos campos (ex.: id="email").
export default function useValidacao(valores, validar) {
    const [tocados, setTocados] = useState({});
    const [tentouEnviar, setTentouEnviar] = useState(false);

    const erros = limparErros(validar(valores));

    const deveMostrar = (campo) => Boolean(erros[campo] && (tentouEnviar || tocados[campo]));

    const tocar = (campo) =>
        setTocados((atuais) => (atuais[campo] ? atuais : { ...atuais, [campo]: true }));

    const erroDo = (campo) => (deveMostrar(campo) ? erros[campo] : null);

    // Props de acessibilidade + classe de erro + onBlur, pra espalhar no input:
    //   <input {...propsCampo("email", "login-input")} ... />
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
