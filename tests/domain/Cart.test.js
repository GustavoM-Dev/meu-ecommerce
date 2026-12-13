import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Cart, MAX_CART_LINES } from '../../src/domain/Cart.js';
import { DomainError } from '../../src/domain/DomainError.js';

// Produto padrão: cabo vendido por metro, R$ 3,90/m, mínimo 1 m, incremento 0,5 m, 100 m em estoque.
function makeProduct(overrides = {}) {
    return {
        id: 1,
        name: 'Cabo de rede Cat6 azul',
        type: 'product',
        unit: 'm',
        priceCents: 390,
        trackStock: true,
        stockHundredths: 10_000,
        minOrderHundredths: 100,
        stepHundredths: 50,
        ...overrides,
    };
}

function assertDomainError(fn, expectedCode) {
    assert.throws(fn, (error) => error instanceof DomainError && error.code === expectedCode);
}

describe('Cart', () => {
    describe('cálculos', () => {
        it('calcula subtotal e total em centavos (2,5 m × R$ 3,90 = R$ 9,75)', () => {
            const cart = new Cart();
            cart.add(makeProduct(), 250);

            assert.equal(cart.items[0].subtotalCents, 975);
            assert.equal(cart.totalCents, 975);
        });

        it('soma o total de vários produtos', () => {
            const cart = new Cart();
            cart.add(makeProduct(), 250);                                                   // R$ 9,75
            cart.add(makeProduct({ id: 2, unit: 'un', priceCents: 150, stepHundredths: 100 }), 300); // R$ 4,50

            assert.equal(cart.totalCents, 1425);
            assert.equal(cart.lineCount, 2);
        });

        it('arredonda meio centavo para cima (0,5 m × R$ 3,33 = R$ 1,665 → R$ 1,67)', () => {
            const cart = new Cart();
            cart.add(makeProduct({ priceCents: 333, minOrderHundredths: 50 }), 50);

            assert.equal(cart.totalCents, 167);
        });
    });

    describe('regras de quantidade', () => {
        it('recusa serviços', () => {
            const cart = new Cart();
            assertDomainError(() => cart.add(makeProduct({ type: 'service', unit: 'h' }), 100), 'SERVICE_NOT_ALLOWED');
        });

        it('recusa quantidade abaixo do mínimo', () => {
            const cart = new Cart();
            assertDomainError(() => cart.add(makeProduct(), 50), 'BELOW_MINIMUM');
        });

        it('recusa quantidade fora do incremento', () => {
            const cart = new Cart();
            assertDomainError(() => cart.add(makeProduct(), 125), 'INVALID_STEP');
        });

        it('conta o incremento a partir do mínimo', () => {
            const product = makeProduct({ minOrderHundredths: 150, stepHundredths: 100 });

            const cart = new Cart();
            cart.add(product, 250); // 1,5 + 1 = 2,5 ✔
            assert.equal(cart.items[0].quantity, 250);

            assertDomainError(() => new Cart().add(product, 200), 'INVALID_STEP'); // 2,0 ✘
        });

        it('recusa quantidade quebrada em produto que não é vendido por metro', () => {
            const cart = new Cart();
            const product = makeProduct({ unit: 'un', stepHundredths: 50 }); // cadastro com incremento errado
            assertDomainError(() => cart.add(product, 150), 'FRACTIONAL_NOT_ALLOWED');
        });

        it('recusa quantidade zero, negativa ou não inteira', () => {
            const cart = new Cart();
            for (const quantity of [0, -100, 1.5, Number.NaN, '100']) {
                assertDomainError(() => cart.add(makeProduct(), quantity), 'INVALID_QUANTITY');
            }
        });
    });

    describe('estoque', () => {
        it('recusa quantidade acima do estoque quando controla estoque', () => {
            const cart = new Cart();
            assertDomainError(() => cart.add(makeProduct({ stockHundredths: 300 }), 350), 'INSUFFICIENT_STOCK');
        });

        it('aceita qualquer quantidade válida quando não controla estoque', () => {
            const cart = new Cart();
            cart.add(makeProduct({ trackStock: false, stockHundredths: 0 }), 10_000);
            assert.equal(cart.items[0].quantity, 10_000);
        });

        it('considera a soma ao adicionar o mesmo produto de novo', () => {
            const cart = new Cart();
            const product = makeProduct({ stockHundredths: 300 });
            cart.add(product, 200);

            assertDomainError(() => cart.add(product, 200), 'INSUFFICIENT_STOCK'); // 4 m > 3 m
        });
    });

    describe('operações', () => {
        it('acumula quantidade ao adicionar o mesmo produto', () => {
            const cart = new Cart();
            cart.add(makeProduct(), 100);
            cart.add(makeProduct(), 150);

            assert.equal(cart.lineCount, 1);
            assert.equal(cart.items[0].quantity, 250);
        });

        it('não altera o carrinho quando uma operação falha', () => {
            const cart = new Cart();
            cart.add(makeProduct(), 100);

            assertDomainError(() => cart.add(makeProduct(), 50_000), 'INSUFFICIENT_STOCK');
            assert.equal(cart.items[0].quantity, 100);
        });

        it('altera a quantidade com setQuantity', () => {
            const cart = new Cart();
            cart.add(makeProduct(), 100);
            cart.setQuantity(makeProduct(), 300);

            assert.equal(cart.items[0].quantity, 300);
        });

        it('recusa setQuantity de produto que não está no carrinho', () => {
            const cart = new Cart();
            assertDomainError(() => cart.setQuantity(makeProduct(), 100), 'ITEM_NOT_FOUND');
        });

        it('remove um produto', () => {
            const cart = new Cart();
            cart.add(makeProduct(), 100);

            assert.equal(cart.remove(1), true);
            assert.equal(cart.isEmpty, true);
            assert.equal(cart.remove(1), false);
        });

        it('não deixa alterar o carrinho pela lista de itens', () => {
            const cart = new Cart();
            cart.add(makeProduct(), 100);

            const items = cart.items;
            items.pop();

            assert.equal(cart.lineCount, 1);
        });

        it(`limita o carrinho a ${MAX_CART_LINES} produtos diferentes`, () => {
            const cart = new Cart();
            for (let id = 1; id <= MAX_CART_LINES; id += 1) {
                cart.add(makeProduct({ id }), 100);
            }

            assertDomainError(() => cart.add(makeProduct({ id: 999 }), 100), 'CART_FULL');
            cart.add(makeProduct({ id: 1 }), 100); // produto já existente continua aceitando
            assert.equal(cart.lineCount, MAX_CART_LINES);
        });

        it('gera para a sessão apenas productId e quantity', () => {
            const cart = new Cart();
            cart.add(makeProduct(), 250);

            assert.deepEqual(cart.toStorage(), [{ productId: 1, quantity: 250 }]);
        });
    });
});