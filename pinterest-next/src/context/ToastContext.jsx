"use client";

import { createContext, useContext, useRef, useState } from "react";

const ToastContext = createContext();

export function ToastProvider({ children }) {
    const [toast, setToast] = useState(null);
    const [visible, setVisible] = useState(false);
    const timerRef = useRef(null);

    function showToast(message) {
        clearTimeout(timerRef.current);

        setToast(message);
        setVisible(false);

        requestAnimationFrame(() => {
            setVisible(true);
        });

        timerRef.current = setTimeout(() => {
            hideToast();
        }, 3000);
    }

    function hideToast() {
        setVisible(false);

        setTimeout(() => {
            setToast(null);
        }, 250);
    }

    return (
        <ToastContext.Provider value={{ showToast }}>
            {children}

            {toast && (
                <div className={`toast ${visible ? "show" : "hide"}`}>
                    {toast}
                </div>
            )}
        </ToastContext.Provider>
    );
}

export function useToast() {
    return useContext(ToastContext);
}
