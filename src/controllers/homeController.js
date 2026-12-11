export const homeController = {
    index(req, res) {
        res.render('pages/home', { title: 'Início' });
    },
};