import { Link } from "react-router-dom";
import "./Admin.css";

export default function AdminLayout({ titulo, subtitulo, voltarPara = "/admin", voltarTexto = "← Painel", children }) {
    return (
        <div className="admin-pagina">
            <header className="admin-topo">
                <Link to="/" className="admin-logo">FarmAuction</Link>
                <nav className="admin-topo-links">
                    <Link to={voltarPara}>{voltarTexto}</Link>
                    <Link to="/">Início</Link>
                </nav>
            </header>

            <main className="admin-conteudo">
                <h1>{titulo}</h1>
                {subtitulo && <p className="admin-subtitulo">{subtitulo}</p>}
                {children}
            </main>
        </div>
    );
}
