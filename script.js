const TITLES = ["idea", "aesthetic", "art", "inspiration", "icon", "drawing", "sketch", "concept art", "manga",
    "fanart", "digital art", "painting", "illustration", "design", "character", "character design", "portrait",];
const IMAGES = Array.from({ length: 44 }, (_, i) => `img-${i + 1}.jpg`);

const createPin = () => {
    const pin = document.createElement("div");
    pin.className = "pin";

    const img = new Image();
    img.src = `imgs/${IMAGES[(Math.random() * IMAGES.length) | 0]}`;
    img.alt = "Pin";
    img.loading = "lazy";
    img.onload = () => pin.classList.add("loaded");

    const saveBtn = document.createElement("button");
    saveBtn.className = "save-button";
    saveBtn.textContent = "Salvar";
    saveBtn.onclick = (e) => {
        e.stopPropagation();
        saveBtn.textContent = "Salvo!";
        saveBtn.style.background = "#0a8c08";
        setTimeout(() => {
            saveBtn.textContent = "Salvar";
            saveBtn.style.background = "";
        }, 1000);
    };

    const title = document.createElement("div");
    title.className = "pin-title";
    title.textContent =
        Math.random() < 0.5 ? TITLES[(Math.random() * TITLES.length) | 0] : "";

    const menuBtn = document.createElement("button");
    menuBtn.className = "menu-button";
    menuBtn.textContent = "⋯";
    menuBtn.onclick = (e) => e.stopPropagation();

    const overlay = document.createElement("div");
    overlay.className = "pin-overlay";

    const imageContainer = document.createElement("div");
    imageContainer.className = "pin-image-container";
    imageContainer.append(img, overlay, saveBtn);

    const pinInfo = document.createElement("div");
    pinInfo.className = "pin-info";
    pinInfo.append(title, menuBtn);

    pin.append(imageContainer, pinInfo);
    return pin;
};

document.getElementById("themeToggle").onclick = () => {
    const isDark = document.body.classList.toggle("dark");
    document.getElementById("themeToggle").textContent = isDark ? "☀️" : "🌙";
};

const gallery = document.getElementById("gallery");
for (let i = 0; i < 60; i++) {
    gallery.appendChild(createPin());
}