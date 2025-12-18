import "./globals.css";
import Link from "next/link";
import ThemeToggle from "../components/ThemeToggle";
import { ToastProvider } from "../context/ToastContext";


export const metadata = {
    title: "Pinterest Clone",
    icons: {
        icon: "logo-pinterest.png",
    },
    description: "Clone do Pinterest com Next.js",
};

export default function RootLayout({ children }) {
    return (
        <html lang="pt-BR">
            <body>
                <header>
                    <Link href="/" aria-label="Ir para a página inicial">
                        <div className="header-icon">
                            <img
                                src="/logo-pinterest.png"
                                alt="Pinterest"
                                className="logo"
                            />
                        </div>
                    </Link>

                    <input
                        type="text"
                        className="search-bar"
                        placeholder="Pesquisar"
                    />

                    <div className="header-actions">
                        <ThemeToggle />

                        <Link href="/profile" aria-label="Ir para o perfil">
                            <div className="header-icon">
                                <div className="profile-button">
                                    <span>P</span>
                                </div>
                            </div>
                        </Link>
                    </div>
                </header>
                <ToastProvider>
                    {children}
                </ToastProvider>
            </body>
        </html>
    );
}
