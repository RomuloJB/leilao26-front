import BaseService from './baseService';

class PessoaPerfilService extends BaseService {
    constructor() {
        super('/pessoa-perfil');
    }

    buscarPorPessoa(pessoaId) {
        return this.get(`/buscar/pessoa/${pessoaId}`);
    }

    atribuir(pessoaId, perfilId) {
        return this.post('/atribuir', { pessoaId, perfilId });
    }

    remover(vinculoId) {
        return this.delete(`/remover/${vinculoId}`);
    }
}

const pessoaPerfilService = new PessoaPerfilService();
export default pessoaPerfilService;
