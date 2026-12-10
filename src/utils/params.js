const MAX_PAGE = 10_000;
const SLUG_MAX_LENGTH = 180;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Lê ?pagina= da URL.
 * Retorna 1 se ausente, o número se válido, ou null se inválido.
 */
export function parsePage(value) {
    if (value === undefined) return 1;
    if (typeof value !== 'string' || !/^\d{1,5}$/.test(value)) return null;

    const page = Number(value);
    return page >= 1 && page <= MAX_PAGE ? page : null;
}

/** Slug válido: minúsculas, números e hífens (ex.: "cabo-de-rede-cat6"). */
export function isValidSlug(value) {
    return typeof value === 'string' && value.length <= SLUG_MAX_LENGTH && SLUG_PATTERN.test(value);
}