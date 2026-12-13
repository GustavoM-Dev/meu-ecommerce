const FLAHS_TYPES = new Set(['sucess', 'error']);

/**
 * Mensagem que sobrevive a UM redirecionamento.
 * Uso no controller: eq.flash('sucess', 'Produto adicionado ao carrinho.');
 * Na view seguinte: locals.flash -> { type, message }
 */
export function flash(req, res, next) {
    res.locals.flash = req.session.flash ?? null;

    if (req.session.flash) {
        delete req.session.flash;
    }

    req.flash = (type, message) => {
        if (!FLAHS_TYPES.has(type)) {
            throw new TypeError(`Tipo de flahs inválido: ${type}`);
        }
        req.session.flash = { type, message: String(message) };
    };

    next();
}