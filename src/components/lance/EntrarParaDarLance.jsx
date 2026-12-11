import React from "react";
import { Link, useLocation } from "react-router-dom";
import "./Lance.css";

export default function EntrarParaDarLance() {
    const location = useLocation();

    return (
        <Link to="/login" state={{ from: location.pathname }} className="botao-lance">
            Entrar para dar lance
        </Link>
    );
}
