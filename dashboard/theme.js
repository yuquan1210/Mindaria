(() => {
    const root = document.documentElement;
    const system = matchMedia('(prefers-color-scheme: dark)');
    const key = 'mindraft-theme';
    let preference;

    function apply(value) {
        preference = ['light', 'dark'].includes(value) ? value : null;
        if (preference) root.dataset.theme = preference;
        else delete root.dataset.theme;
        const dark = preference ? preference === 'dark' : system.matches;
        root.classList.toggle('night', dark);
        document.dispatchEvent(new Event('themechange'));
    }

    function restore() {
        try {
            apply(localStorage.getItem(key));
        } catch {
            apply(preference);
        }
    }

    restore();
    system.addEventListener('change', () => apply(preference));
    window.addEventListener('pageshow', event => {
        if (event.persisted) restore();
    });
    window.addEventListener('storage', event => {
        if (event.key === key || event.key === null) restore();
    });
    document.addEventListener('click', event => {
        if (!event.target.closest('[data-theme-toggle]')) return;
        apply(root.classList.contains('night') ? 'light' : 'dark');
        try {
            localStorage.setItem(key, preference);
        } catch {
            // Storage is optional, including in private browsing.
        }
    });
})();
