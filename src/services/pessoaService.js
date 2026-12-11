import BaseService from './baseService';

class PessoaService extends BaseService {
    constructor() {
        super('/pessoa');
    }

    buscar(termo = '') {
        const filtro = termo.trim() ? `?termo=${encodeURIComponent(termo.trim())}` : '';
        return this.get(`/buscar${filtro}`);
    }

    trocarSenha({ senhaAtual, novaSenha }) {
        return this.put('/trocar-senha', { senhaAtual, novaSenha });
    }
}

const pessoaService = new PessoaService();
export default pessoaService;
