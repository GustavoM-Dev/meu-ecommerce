import { randomBytes, timingSafeEqual } from 'node:crypto';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * Proteção CSRF (padrão "synchronizer token"):
 * - em leituras (GET), garante que a sessão tenha um token e o entrega às views;
 * - em escritas (POST etc.), exige que o formulário devolva o mesmo token.
 */
export function csrfProtection(req, res, next) {
    if (SAFE_METHODS.has(req.method)) {
        req.session.csrfToken ??= randomBytes(32).toString('base64url');
        res.locals.csrfToken = req.session.csrfToken;
        return next();
    }

    const expected = req.session.csrfToken;
    const received = req.body?._csrf;

    if (typeof expected !== 'string' || typeof received !== 'string' || !safeEqual(expected, received)) {
        const error = new Error('Token CSRF ausente ou inválido.');
        error.status = 403;
        return next(error);
    }

    res.local.csrfToken = expected;
    next();
}

// Compara em tempo constante: o tempo de resposta não revela quantos caracteres acertaram.
function safeEqual(a, b) {
    const bufferA = Buffer.from(a);
    const bufferB = Buffer.from(b);
    return bufferA.length === bufferB.length && timingSafeEqual(bufferA, bufferB);
}