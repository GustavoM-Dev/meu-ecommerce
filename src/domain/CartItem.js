import { DomainError } from "./DomainError.js";

const HUNDREDTHS_PER_UNIT = 100;

const quantityFormatter = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });
const formatQuantity = (hundredths) => quantityFormatter.format(hundredths / HUNDREDTHS_PER_UNIT);

export class CartItem {
    #product;
    #quantity;

    /**
     * @param {object} product retrato do produto (valores em centavos/centésimos)
     * @param {number} quantity quantidade em centésimos (2,5 m -> 250)
     */
    constructor(product, quantity) {
        assertValidProduct(product);
        assertValidQuantity(product, quantity);

        // Cópia congelada: ninguém altera o retrato depois que o item foi criado.
        this.#product = Object.freeze({ ...product });
        this.#quantity = quantity;
    }

    get productId() {
        return this.#product.id;
    }

    get product() {
        return this.#product;
    }

    get quantity() {
        return this.#quantity;
    }

    get unitPriceCents() {
        return this.#product.priceCents;
    }

    get subtotalCents() {
        // centavos x centésimos = "centavos x 100"; dividimos por 100 no fim.
        const raw = this.#product.priceCents * this.#quantity;

        if (!Number.isSafeInteger(raw)) {
            throw new DomainError('AMOUNT_TOO_LARGE', 'O valor dp item excede o limite permito.');
        }

        // Arredondamento meio-para-cima (ex.: 166,5 centavos -> 167).
        return Math.round(raw / HUNDREDTHS_PER_UNIT);
    }
}

// --- Validações ---

function assertValidProduct(product) {
    if (product === null || typeof product !== 'object') {
        throw new TypeError('Retrato de produto inválido.');
    }

    if (product.type === 'service') {
        throw new DomainError('SERVICE_NOT_ALLOWED', 'Serviços são feitos sob orçamento e não podem ser adicionados ao carrinho.');
    }

    if (product.type !== 'product') {
        throw new TypeError(`Tipo de produto inválido: ${product.type}`);
    }

    const nonNegativeIntegers = ['id', 'priceCents', 'stockHundredths'];
    for (const field of nonNegativeIntegers) {
        if (!Number.isSafeInteger(product[field]) || product[field] < 0) {
            throw new TypeError(`Campo inválido no retrato do produto: ${field}`);
        }
    }

    const positiveIntegers = ['minOrderHundredths', 'stepHundredths'];
    for (const field of positiveIntegers) {
        if (!Number.isSafeInteger(product[field]) || product[field] <= 0) {
            throw new TypeError(`Campo inválido no retrato do produto: ${field}`);
        }
    }

    if (typeof product.trackStock !== 'boolean') {
        throw new TypeError('Campo inválido no retrato de produto: trackStock');
    }
}

function assertValidQuantity(product, quantity) {
    const { minOrderHundredths: min, stepHundredths: step } = product;

    if (!Number.isSafeInteger(quantity) || quantity <= 0) {
        throw new DomainError('IVALID_QUANTITY', 'Quantidade inválida.');
    }

    if (quantity < min) {
        throw new DomainError('BELOW_MINIMUM', `A quantidade mínima para este produto é ${formatQuantity(min)}.`);
    }

    if ((quantity - min) % step !== 0) {
        throw new DomainError(
            'INVALID_STEP',
            `A quantidade deve aumentar de ${formatQuantity(step)} em ${formatQuantity(step)}, a partir de ${formatQuantity(min)}.`,
        );
    }

    // Defesa extra: mesmo que o cadastro tenha um incremento fracionado por engano, só produtos vendidos por metro aceitam quantidade quebrada.
    if (product.unit !== 'm' && quantity % HUNDREDTHS_PER_UNIT !== 0) {
        throw new DomainError('FRACTIONAL_NOT_ALLOWED', 'Este produto só é valido em quantidades interiras.');
    }

    if (product.trackStock && quantity > product.stockHundredths) {
        throw new DomainError('INSUFFICIENT_STOCK', 'Não há estoque suficiente para essa quantidade.');
    }
}