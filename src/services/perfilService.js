import BaseService from './baseService';

class PerfilService extends BaseService {
    constructor() {
        super('/perfil');
    }
}

const perfilService = new PerfilService();
export default perfilService;
