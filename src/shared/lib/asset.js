/** Pełny adres pliku z folderu public/ (pełny, żeby działał też w url() w CSS). */
export const asset = (path) => new URL(import.meta.env.BASE_URL + path, document.baseURI).href;
