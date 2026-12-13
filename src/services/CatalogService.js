import { formatBRL, toHundredths } from '../utils/money.js';

const PRODUCTS_PER_PAGE = 24;

// Allowlist: só as colunas que a listagem realmente precisa.
const LIST_ATTRIBUTE = [
    'id', 'name', 'slug', 'sku', 'manufacturer', 'price', 'unit', 'type',
    'trackStock', 'stockQuantity', 'minOrderQuantity',
];

export class CatalogService {
    #Product;
    #Category;

    constructor({ Product, Category }) {
        this.#Product = Product;
        this.#Category = Category;
    }

    async listProducts({ page }) {
        return this.#paginate({ where: {}, page });
    }

    async listProductsByCategory(slug, { page }) {
        const category = await this.#Category.findOne({
            where: { slug, isActive: true },
            attributes: ['id', 'name', 'slug'],
            include: [{
                model: this.#Category,
                as: 'children',
                where: { isActive: true },
                required: false,
                attributes: ['id', 'name', 'slug']
            }],
        });

        if (!category) return null;

        const categoryIds = [category.id, ...category.children.map((child) => child.id)];
        const result = await this.#paginate({ where: { categoryId: categoryIds }, page });

        if (!result) return null;

        return {
            category: {
                name: category.name,
                slug: category.slug,
                subcategories: category.children.map(({ name, slug }) => ({ name, slug })),
            },
            ...result,
        };
    }

    async findProductBySlug(slug) {
        const product = await this.#Product.findOne({
            where: { slug, isActive: true },
            include: [this.#activeCategoryInclude()],
        });

        return product ? toProductDetail(product) : null;
    }

    async #paginate({ where, page }) {
        const { count, rows } = await this.#Product.findAndCountAll({
            where: { ...where, isActive: true, type: 'product' },
            attributes: LIST_ATTRIBUTE,
            include: [this.#activeCategoryInclude()],
            order: [['name', 'ASC'], ['id', 'ASC']],
            limit: PRODUCTS_PER_PAGE,
            offset: (page - 1) * PRODUCTS_PER_PAGE,
        });

        const totalPages = Math.max(1, Math.ceil(count / PRODUCTS_PER_PAGE));
        if (page > totalPages) return null;

        return {
            products: rows.map(toProductSummary),
            pagination: { page, totalPages, totalItems: count },
        };
    }

    #activeCategoryInclude() {
        return {
            model: this.#Category,
            as: 'category',
            where: { isActive: true },
            attributes: ['name', 'slug'],
        };
    }
}

// --- Conversão do model para os dados que a view recebe ---

function isAvailable(product) {
    if (!product.trackStock) return true;
    return toHundredths(product.stockQuantity) >= toHundredths(product.minOrderQuantity);
}

function toProductSummary(product) {
    const isService = product.type === 'service';
    const priceCents = isService ? null : toHundredths(product.price);

    return {
        id: product.id,
        name: product.name,
        slug: product.slug,
        sku: product.sku,
        manufacturer: product.manufacturer,
        unit: product.unit,
        priceCents,
        priceFormatted: isService ? null : formatBRL(priceCents),
        isAvailable: isService ? NULL : isAvailable(product),
        category: { name: product.category.name, slug: product.category.slug },
    };
}

function toProductDetail(product) {
    return {
        ...toProductSummary(product),
        type: product.type,
        descrption: product.description,
        manufacturerPartNumber: product.manufacturerPartNumber,
        weightGrams: product.weightGrams,
        specifications: normalizeSpecifications(product.specifications),
    };
}

function normalizeSpecifications(value) {
    if (value == null) return null;
    if (typeof value === 'object') return value;

    try {
        return JSON.parse(value);
    } catch {
        return null;
    }
}