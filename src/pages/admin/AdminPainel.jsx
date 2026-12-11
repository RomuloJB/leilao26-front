import { Link } from "react-router-dom";
import AdminLayout from "../../components/admin/AdminLayout";

const SECOES = [
    { caminho: "/admin/pessoas", icone: "👤", titulo: "Pessoas", descricao: "Contas cadastradas, dados e perfis de acesso." },
    { caminho: "/admin/perfis", icone: "🛡️", titulo: "Perfis", descricao: "Tipos de perfil disponíveis no sistema." },
    { caminho: "/admin/categorias", icone: "🗂️", titulo: "Categorias", descricao: "Categorias usadas para organizar os leilões." },
];

export default function AdminPainel() {
    return (
        <AdminLayout
            titulo="Área administrativa"
            subtitulo="Escolha o que deseja gerenciar."
            voltarPara="/"
            voltarTexto="← Início"
        >
            <div className="admin-painel-grid">
                {SECOES.map((secao) => (
                    <Link key={secao.caminho} to={secao.caminho} className="admin-painel-card">
                        <span className="admin-painel-icone" aria-hidden="true">{secao.icone}</span>
                        <strong>{secao.titulo}</strong>
                        <span>{secao.descricao}</span>
                    </Link>
                ))}
            </div>
        </AdminLayout>
    );
}
