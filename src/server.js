import { app } from './app.js';
import { env } from './config/env.js';
import { sequelize } from './config/database.js';
import { sessionStore } from './config/session.js';

try {
    await sequelize.authenticate();
    console.log('Conexão com o MySQL estabelecida.');
} catch (error) {
    console.error('Não foi possível conectar ao MySQL:', error.message);
    process.exit(1);
}

const server = app.listen(env.port, () => {
    console.log(`Servidor rodando em http://localhost:${env.port}`);
});

server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
        console.error(`A porta ${env.port} já está em uso. Feche o outro processo ou mude PORT no .env.`);
    } else {
        console.error('Erro no servidor:', error);
    }
    process.exit(1);
});

async function encerrar() {
    server.close();
    await sessionStore.close();
    await sequelize.close();
    process.exit(0);
}

process.on('SIGINT', encerrar);
process.on('SIGTERM', encerrar);