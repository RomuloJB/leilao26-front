export function mensagemDoErro(error, mensagemPadrao) {
    return error?.response?.data?.message || mensagemPadrao;
}
