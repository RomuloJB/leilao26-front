import React from "react";
import { formatarValor } from "../utils/format";

const MAX_DIGITOS = 15;

export default function InputMoeda({ name, value, onChange, ...props }) {
    const exibido = value === "" || value == null ? "" : formatarValor(value);

    const handleChange = (event) => {
        const digitos = event.target.value.replace(/\D/g, "").slice(0, MAX_DIGITOS);
        const numero = digitos ? Number(digitos) / 100 : "";
        onChange({ target: { name, value: numero } });
    };

    return (
        <input
            {...props}
            name={name}
            type="text"
            inputMode="numeric"
            placeholder="R$ 0,00"
            value={exibido}
            onChange={handleChange}
        />
    );
}
