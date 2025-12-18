export function getSavedPins() {
    if (typeof window === "undefined") return [];
    return JSON.parse(localStorage.getItem("savedPins")) || [];
}

export function savePin(pin) {
    const saved = getSavedPins();
    const exists = saved.find((p) => p.id === pin.id);

    if (!exists) {
        localStorage.setItem("savedPins", JSON.stringify([...saved, pin]));
    }
}

export function removePin(pinId) {
    const saved = getSavedPins();
    const updated = saved.filter((p) => p.id !== pinId);
    localStorage.setItem("savedPins", JSON.stringify(updated));
}
