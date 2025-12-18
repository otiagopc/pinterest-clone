"use client";

import { useEffect, useState } from "react";
import Pin from "../../components/Pin";
import { getSavedPins, removePin } from "../../utils/storage";
import { useToast } from "../../context/ToastContext";

export default function Profile() {
    const [pins, setPins] = useState([]);
    const { showToast } = useToast();

    useEffect(() => {
        // simula carregamento para UX
        setTimeout(() => {
            setPins(getSavedPins());
        }, 400);
    }, []);

    function handleRemove(pinId) {
        const removedPin = pins.find((p) => p.id === pinId);

        removePin(pinId);
        setPins(getSavedPins());

        showToast("Pin removido");

    }

    return (
        <main className="profile-page">
            <h2 className="profile-title">Pins salvos</h2>

            {/* ESTADO VAZIO */}
            {pins.length === 0 && (
                <div className="profile-empty">
                    <p>Você ainda não salvou nenhum pin</p>
                </div>
            )}

            {/* GRID DE PINS */}
            {pins.length > 0 && (
                <div className="gallery">
                    {pins.map((pin) => (
                        <Pin
                            key={pin.id}
                            pin={pin}
                            isSaved
                            onRemove={handleRemove}
                            mode="profile"
                        />
                    ))}
                </div>
            )}
        </main>
    );
}
