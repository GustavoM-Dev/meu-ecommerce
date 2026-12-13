/** Número de produtos diferentes no carrinho, para o ícone do header. Não consulta o banco. */
export function cartCount(req, res, next) {
    const cart = req.session?.cart;
    res.locals.cartCount = Array.isArray(cart) ? cart.length : 0;
    next();
}