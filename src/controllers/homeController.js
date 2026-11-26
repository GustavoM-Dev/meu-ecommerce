export const homeController = {
    index(req, res) {
        res.render('pages/home', { titulo: 'JKJ Componentes Eletrônicos' });
    },
};