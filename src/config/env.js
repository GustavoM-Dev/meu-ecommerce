const obrigatorias = ['DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'];
const faltando = obrigatorias.filter((nome) => !process.env[nome]);

if (faltando.length > 0) {
    throw new Error(`Variáveis de ambiente ausentes: ${faltando.join(', ')}`);
}

function lerPorta(valor, nome) {
    const porta = Number(valor);
    if (!Number.isInteger(porta) || porta < 1 || porta > 65535) {
        throw new Error(`${nome} inválida: deve ser um número entre 1 e 65535`);
    }
    return porta;
}

export const env = Object.freeze({
    nodeEnv: process.env.NODE_ENV ?? 'development',
    port: lerPorta(process.env.PORT ?? '3000', 'PORT'),
    db: Object.freeze({
        host: process.env.DB_HOST,
        port: lerPorta(process.env.DB_PORT, 'db_port'),
        name: process.env.DB_NAME,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
    }),
});