import BaseService from './baseService';

class PessoaService extends BaseService {
    constructor() {
        super('/pessoa');
    }

    // troca a senha do usuário logado (o token identifica quem é)
    trocarSenha({ senhaAtual, novaSenha }) {
        return this.put('/trocar-senha', { senhaAtual, novaSenha });
    }
}

const pessoaService = new PessoaService();
export default pessoaService;
