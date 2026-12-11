// Regras de validação reaproveitadas pelos formulários.
// Cada função recebe o valor e devolve a mensagem de erro, ou null se estiver tudo certo.

export const SENHA_MIN = 6;
export const TEXTO_MAX = 255; // colunas varchar(255) do banco (padrão do Hibernate)
export const IMAGEM_MAX_MB = 1; // limite padrão de upload do Spring (spring.servlet.multipart.max-file-size)

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const REGEX_USERNAME = /^[a-zA-Z0-9._-]+$/;

export function obrigatorio(valor, mensagem) {
    return String(valor ?? "").trim() ? null : mensagem;
}

export function validarEmail(email) {
    if (!email.trim()) return "Informe o e-mail.";
    if (!REGEX_EMAIL.test(email.trim())) return "E-mail inválido. Ex.: nome@dominio.com";
    return null;
}

export function validarUsername(username) {
    const valor = username.trim();
    if (!valor) return "Informe o nome de usuário.";
    if (valor.length < 3) return "O usuário deve ter pelo menos 3 caracteres.";
    if (valor.length > 30) return "O usuário deve ter no máximo 30 caracteres.";
    if (!REGEX_USERNAME.test(valor)) return "Use apenas letras, números, ponto, hífen ou underline (sem espaços).";
    return null;
}

export function validarNovaSenha(senha) {
    if (!senha) return "Informe a senha.";
    if (senha.length < SENHA_MIN) return `A senha deve ter pelo menos ${SENHA_MIN} caracteres.`;
    if (!/[A-Za-z]/.test(senha) || !/\d/.test(senha)) return "A senha deve conter letras e números.";
    return null;
}

export function validarConfirmacaoSenha(senha, confirmacao) {
    if (!confirmacao) return "Confirme a senha.";
    if (senha !== confirmacao) return "As senhas não coincidem.";
    return null;
}

export function validarCodigo(codigo) {
    if (!codigo) return "Informe o código recebido por e-mail.";
    if (!/^\d{6}$/.test(codigo)) return "O código tem 6 dígitos numéricos.";
    return null;
}

export function validarTamanho(valor, { min, max, rotulo }) {
    const tamanho = String(valor ?? "").trim().length;
    if (min && tamanho < min) return `${rotulo} deve ter pelo menos ${min} caracteres.`;
    if (max && tamanho > max) return `${rotulo} deve ter no máximo ${max} caracteres (atual: ${tamanho}).`;
    return null;
}

export function validarImagens(arquivos) {
    const naoImagem = arquivos.find((arquivo) => !arquivo.type.startsWith("image/"));
    if (naoImagem) return `"${naoImagem.name}" não é uma imagem.`;

    const grande = arquivos.find((arquivo) => arquivo.size > IMAGEM_MAX_MB * 1024 * 1024);
    if (grande) {
        const mb = (grande.size / (1024 * 1024)).toFixed(1);
        return `"${grande.name}" tem ${mb} MB. O limite é ${IMAGEM_MAX_MB} MB por imagem.`;
    }
    return null;
}

// Remove as chaves sem erro: { titulo: null, descricao: "..." } -> { descricao: "..." }
export function limparErros(erros) {
    return Object.fromEntries(Object.entries(erros).filter(([, mensagem]) => mensagem));
}
