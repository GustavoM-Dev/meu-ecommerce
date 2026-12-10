// DECIMAL(10,2): ATÉ 8 DIGITOS INTEIROS E ATÉ 2 CASAS DECIMAIS, SEM SINAL.
const DECIMAL_10_2 = /^(\d{1,8})(?:\.(\d{1,2}))?$/;

/**
 *  Converte um DECIMAL(10,2) ("10.90") em inteiro de centésimos (1090)
 *  sem passar por número com vírgula flutuante.
 *  Serve para preço (centavos) e para quantidades (ex.: 2.50 m -> 250).
 */
export function toHundredths(value) {
    const text = String(value);
    const match = DECIMAL_10_2.exec(text);

    if (!match) {
        throw new TypeError(`Valor decimal inválido: "${text}"`);
    }

    const [, integerPart, fractionPart = ''] = match;
    return Number(integerPart) * 100 + Number(fractionPart.padEnd(2, '0'));
}

const brlFormatter = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
});

export function formatBRL(cents) {
    return brlFormatter.format(cents / 100);
}