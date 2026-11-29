const FONT_STYLESHEET =
  "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@300;400;500;600;700&display=swap";

export function loadFonts() {
  if (typeof document === "undefined" || !document.head) return;
  if (document.head.querySelector("link[data-fintree-fonts]")) return;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = FONT_STYLESHEET;
  link.setAttribute("data-fintree-fonts", "");
  document.head.appendChild(link);
}

loadFonts();
