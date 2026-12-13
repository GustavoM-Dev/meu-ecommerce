import session, { Session } from 'express-session';
import MySQLStoreFactory from 'express-mysql-session';
import { env } from './env.js';

const MySQLStore = MySQLStoreFactory(session);

const SESSION_MAX_AGE_MS = 1000 * 60 * 60 * 24 * 7;

export const sessionStore = new MySQLStore({
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    database: env.db.name,
    createDatabaseTable: false,
    expiration: SESSION_MAX_AGE_MS,
    clearExpired: true,
    checkExpirationInterval: 15 * 60 * 1000,
    connectionLimit: 5,
});

export const sessionMiddleware = session({
    // O prefixo __Host- exige HTTPS; por isso só é usado em produção.
    name: env.isProduction ? '__Host-jkj.sid' : 'jkj.sid',
    secret: env.sessionSecret,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: env.isProduction,
        maxAge: SESSION_MAX_AGE_MS,
        path: '/',
    },
});