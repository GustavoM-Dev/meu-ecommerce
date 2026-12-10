import { isValidSlug, parsePage } from '../utils/params.js';

export class CatalogController {
    #catalogService;

    constructor(catalogService) {
        this.#catalogService = catalogService;
    }

    // Arrow functions como campos da classe: o "this" fica preso à instância,
    // então o Express pode chamar o método "solto" sem perder o contexto.

    listProducts = async (req, res, next) => {
        const page = parsePage(req.query.pagina);
        if (page === null) return res.status(400).send('Página inválida.');

        const result = await this.#catalogService.listProducts({ page });
        if (!result) return next(); // página além da última -> 404

        res.render('pages/products', {
            title: 'Produtos',
            basePath: '/produtos',
            category: null,
            ...result,
        });
    };

    showCategory = async (req, res, next) => {
        const { slug } = req.params;
        if (!isValidSlug(slug)) return next();

        const page = parsePage(req.query.pagina);
        if (page === null) return res.status(400).send('Página inválida.');

        const result = await this.#catalogService.listProductsByCategory(slug, { page });
        if (!result) return next();

        res.render('pages/products', {
            title: result.category.name,
            basePath: `/categorias/${result.category.slug}`,
            ...result,
        });
    };

    showProduct = async (req, res, next) => {
        const { slug } = req.params;
        if (!isValidSlug(slug)) return next();

        const product = await this.#catalogService.findProductBySlug(slug);
        if (!product) return next();

        res.render('pages/product', { title: product.name, product });
    };
}