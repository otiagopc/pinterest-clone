"use client";

import { useEffect, useState } from "react";
import Pin from "./Pin";
import { getSavedPins, savePin } from "../utils/storage";
import { shuffleArray } from "../utils/shuffle";
import TITLES from "../data/titles";
import { useToast } from "../context/ToastContext";

export default function PinGrid({ pins }) {
    const [shuffledPins, setShuffledPins] = useState([]);
    const [savedPins, setSavedPins] = useState([]);
    const { showToast } = useToast();

    useEffect(() => {

        const withTitles = shuffleArray(pins).map((pin) => ({
            ...pin,
            title:
                Math.random() < 0.5
                    ? ""
                    : TITLES[Math.floor(Math.random() * TITLES.length)],
        }));

        setTimeout(() => {
            setShuffledPins(withTitles);
            setSavedPins(getSavedPins());
        }, 500);
    }, [pins]);

    function handleSave(pin) {
        savePin(pin);
        setSavedPins(getSavedPins());

        showToast("Pin salvo");

    }




    return (
        <>
            {shuffledPins.map((pin) => (
                <Pin
                    key={pin.id}
                    pin={pin}
                    onSave={handleSave}
                    onRemove={(id) => {
                        localStorage.setItem(
                            "savedPins",
                            JSON.stringify(
                                getSavedPins().filter((p) => p.id !== id)
                            )
                        );
                        setSavedPins(getSavedPins());
                    }}
                    isSaved={savedPins.some((p) => p.id === pin.id)}
                />
            ))}
        </>
    );

}
