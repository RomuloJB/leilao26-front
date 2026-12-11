export function leilaoAgendado(leilao) {
    return leilao?.status === "ABERTO"
        && !!leilao.dataHoraInicio
        && new Date(leilao.dataHoraInicio) > new Date();
}

export function statusParaExibir(leilao) {
    if (leilaoAgendado(leilao)) return "AGENDADO";
    return leilao?.status || "SEM STATUS";
}

const ORDEM_STATUS = {
    ABERTO: 0,
    AGENDADO: 1,
    EM_ANALISE: 2,
    ENCERRADO: 3,
    CANCELADO: 4,
};

function emMilissegundos(data) {
    return data ? new Date(data).getTime() : 0;
}

export function compararLeiloes(a, b) {
    const statusA = statusParaExibir(a);
    const statusB = statusParaExibir(b);
    const ordemA = ORDEM_STATUS[statusA] ?? Object.keys(ORDEM_STATUS).length;
    const ordemB = ORDEM_STATUS[statusB] ?? Object.keys(ORDEM_STATUS).length;

    if (ordemA !== ordemB) return ordemA - ordemB;
    if (statusA === "ABERTO") return emMilissegundos(a.dataHoraFim) - emMilissegundos(b.dataHoraFim);
    if (statusA === "AGENDADO") return emMilissegundos(a.dataHoraInicio) - emMilissegundos(b.dataHoraInicio);
    return emMilissegundos(b.dataHoraFim) - emMilissegundos(a.dataHoraFim);
}
