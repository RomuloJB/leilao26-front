export function leilaoAgendado(leilao) {
    return leilao?.status === "ABERTO"
        && !!leilao.dataHoraInicio
        && new Date(leilao.dataHoraInicio) > new Date();
}

export function statusParaExibir(leilao) {
    if (leilaoAgendado(leilao)) return "AGENDADO";
    return leilao?.status || "SEM STATUS";
}
