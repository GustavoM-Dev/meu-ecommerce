// Menu principal recolhível no celular.
// Sem JavaScript o menu fica sempre visível; com JS ele começa fechado em telas pequenas.

(() => {
    const header = document.querySelector('[data-header]');
    if (!header) return;

    const toggle = header.querySelector('[data-menu-toggle]');
    const label = header.querySelector('[data-menu-label]');
    if (!toggle) return;

    header.classList.add('site-header--enhanced');

    const setOpen = (open) => {
        header.classList.toggle('site-header--open', open);
        toggle.setAttribute('aria-expanded', String(open));
        if (label) label.textContent = open ? 'Fechar menu' : 'Abrir menu';
    };

    toggle.addEventListener('click', () => {
        setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });

    // Esc fecha o menu e devolve o foco ao botão.
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
            setOpen(false);
            toggle.focus();
        }
    });

    // Ao passar para o layout de desktop, garante o estado fechado (o CSS já mostra o menu).
    const desktop = window.matchMedia('(min-width: 768px)');
    desktop.addEventListener('change', (event) => {
        if (event.matches) setOpen(false);
    });
})();
