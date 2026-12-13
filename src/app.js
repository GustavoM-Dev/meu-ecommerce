import path from 'node:path';
import express from 'express';
import { router } from './routes/index.js';
import { sessionMiddleware } from './config/session.js';
import { csrfProtection } from './middlewares/csrf.js';
import { flash } from './middlewares/flash.js';
import { cartCount } from './middlewares/cartCount.js';

export const app = express();

app.disable('x-powered-by');

app.set('view engine', 'ejs');
app.set('views', path.join(import.meta.dirname, 'views'));

app.use(express.static(path.join(import.meta.dirname, 'public')));

app.use(express.urlencoded({ extended: false, limit: '100kb' }));
app.use(express.json({ limit: '100kb' }));

app.use(sessionMiddleware);
app.use(csrfProtection);
app.use(flash);
app.use(cartCount);

app.use(router);

app.use((req, res) => {
    res.status(404).send('Página não encontrada.');
});

app.use((err, req, res, next) => {
    const status = Number.isInteger(err.status) && err.status >= 400 && err.status < 600 ? err.status : 500;

    if (status >= 500) console.error(err);

    res.status(status).send(status >= 500 ? 'Erro interno do servidor.' : 'Requisição inválida.');
});