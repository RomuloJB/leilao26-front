export function Carregando({ texto = "Carregando..." }) {
    return (
        <div className="admin-estado" role="status">
            <div className="admin-spinner" />
            <p>{texto}</p>
        </div>
    );
}

export function EstadoVazio({ titulo, children }) {
    return (
        <div className="admin-estado">
            <h2>{titulo}</h2>
            {children && <p>{children}</p>}
        </div>
    );
}

export function Alerta({ tipo, children }) {
    if (!children) return null;

    return (
        <div className={`admin-alerta admin-alerta-${tipo}`} role={tipo === "erro" ? "alert" : "status"}>
            {children}
        </div>
    );
}

export function EtiquetaPerfil({ tipo }) {
    const classe = tipo === "ADMIN" ? "admin-etiqueta admin-etiqueta-admin" : "admin-etiqueta";
    return <span className={classe}>{tipo}</span>;
}
