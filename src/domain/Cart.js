import { CartItem } from "./CartItem.js";
import { DomainError } from "./DomainError.js";

// Limite de linhas: impede que alguém infle a sessão com milhares de itens.
export const MAX_CART_LINES = 50;

export class Cart {
    #items = new Map(); // productId -> CartItem

    /** Adiciona quantidade (soma à que já existe para o mesmo produto). */
    add(product, quantity) {
        if (!Number.isSafeInteger(quantity) || quantity <= 0) {
            throw new DomainError('INVALID_QUANTITY', 'Quantidade inválida.');
        }

        const current = this.#items.get(product.id);

        if (!current && this.#items.size >= MAX_CART_LINES) {
            throw new DomainError('CART_FULL', `O carrinho aceito no máximo ${MAX_CART_LINES} produtos diferentes.`);
        }

        const newQuantity = (current?.quantity ?? 0) + quantity;

        // O CartItem valida ANTES de entrar no Map: se a regra falhar, o carrinho continua exatamente como estava.
        this.#items.set(product.id, new CartItem(product, newQuantity));
    }

    /** Define a quantidade exata de um produto que já está no carrinho. */
    setQuantity(product, quantity) {
        if (!this.#items.has(product.id)) {
            throw new DomainError('ITEM_NOT_FOUND', 'Este produto não está no carrinho.');
        }

        this.#items.set(product.id, new CartItem(product, quantity));
    }

    /** Remmove o produto. Retorna true se ele estava no carrinho. */
    remove(productId) {
        return this.#items.delete(productId);
    }

    has(productId) {
        return this.#items.has(productId);
    }

    /** Cópia da lista: alterar o array retornado não altera o carrinho. */
    get items() {
        return [...this.#items.values()];
    }

    get lineCount() {
        return this.#items.size;
    }

    get isEmpty() {
        return this.#items.size === 0;
    }

    get totalCents() {
        let total = 0;
        for (const item of this.#items.values()) {
            total += item.subtotalCents;
        }

        if (!Number.isSafeInteger(total)) {
            throw new DomainError('AMOUNT_TOO_LARGE', 'O valor do carrinho excede o limite permitido.');
        }

        return total;
    }

    /** O que vai para a sessão: só identificadores e quantidades, nunca preço. */
    toStorage() {
        return this.items.map((item) => ({ productId: item.productId, quantity: item.quantity }));
    }
}