"use client";

import { useEffect, useState } from "react";

export default function Pin({
    pin,
    onSave,
    onRemove,
    isSaved,
    mode = "home", // "home" | "profile"
}) {
    const [removing, setRemoving] = useState(false);

    function handleSave() {
        if (!isSaved && onSave) {
            onSave(pin);
        }
    }

    function handleRemoveClick() {
        setRemoving(true);
        setTimeout(() => {
            onRemove(pin.id);
        }, 200);
    }

    return (
        <div className={`pin loaded ${removing ? "removing" : ""}`}>
            <div className="pin-image-container">
                <img src={pin.image} alt="Pin" />
                <div className="pin-overlay"></div>

                {/* BOTÃO SALVAR — APENAS NA HOME */}
                {mode === "home" && onSave && (
                    <button
                        className={`save-button ${isSaved ? "saved" : ""}`}
                        onClick={handleSave}
                    >
                        {isSaved ? "Salvo" : "Salvar"}
                    </button>
                )}

                {/* BOTÃO REMOVER — APENAS NO PERFIL */}
                {mode === "profile" && onRemove && (
                    <button
                        className="save-button remover"
                        onClick={handleRemoveClick}
                    >
                        Remover
                    </button>
                )}
            </div>

            <div className="pin-info">
                {pin.title && <div className="pin-title">{pin.title}</div>}
                <button className="menu-button">⋯</button>
            </div>
        </div>
    );
}
