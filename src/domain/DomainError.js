/**
 * Violação de uma regra de negócio. A mensagem é segura para exibir ao cliente;
 * o code permite que o controller decida como responder sem depender do texto.
 */
export class DomainError extends Error {
    constructor(code, message) {
        super(message);
        this.name = 'DomainError';
        this.code = code;
    }
}