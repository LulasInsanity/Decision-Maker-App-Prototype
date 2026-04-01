    document.addEventListener('DOMContentLoaded', async () => {
        const $ = id => document.getElementById(id);
        const select = $('location-select');
        if (!select) return;

        const img = $('location-image');
        const nameEl = $('location-name');
        const submit = $('submit-btn');
        const scanBtn = $('scan-btn');
        const viewGhostsBtn = $('view-ghosts-btn');
        const ghostsContainer = $('ghosts-container');
        const ghostsList = $('ghosts-list');
        const ghostsCount = $('ghosts-count');
        const ghostsTypes = $('ghosts-types');
        const ghostsDescription = $('ghosts-description');

        if (scanBtn) scanBtn.disabled = true;
        if (ghostsContainer) ghostsContainer.style.display = 'none';

        let ghostsData = [];
        try {
            const res = await fetch('data.json');
            if (!res.ok) throw new Error('Failed to load data.json');
            const data = await res.json();
            ghostsData = Array.isArray(data) ? data : [];
        } catch (e) {
            console.error('Error loading ghosts data:', e);
            ghostsData = [];
        } finally {
            if (scanBtn) scanBtn.disabled = false;
        }

        const locationToEnvironments = {
            mansion: ['old_houses', 'houses', 'historic_sites', 'mansion'],
            asylum: ['schools', 'sites_of_violence', 'workplaces'],
            farm: ['remote_villages', 'occupied_homes', 'family_homes', 'farm'],
            basement: ['underground_structures', 'basement'],
            unknown: []
        };

        const updatePreview = () => {
            const opt = select.options[select.selectedIndex] || {};
            const src = opt.dataset?.img || 'static/location_unknown.png';
            if (img) img.src = src;
            if (nameEl) nameEl.textContent = 'Selected location: ' + (opt.text || 'Unknown');
        };

        const shuffle = arr => {
            const a = arr.slice();
            for (let i = a.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [a[i], a[j]] = [a[j], a[i]];
            }
            return a;
        };

        const sample = (arr, n) => shuffle(arr).slice(0, Math.min(n, arr.length));

        const matchesLocation = (ghost, loc) => {
            if (!ghost || !Array.isArray(ghost.preferred_environment)) return false;
            const envs = locationToEnvironments[loc] || [];
            return envs.length && ghost.preferred_environment.some(e => envs.includes(e));
        };

        const updateGhostsInfo = ghosts => {
            const g = ghosts || [];
            if (ghostsCount) ghostsCount.textContent = `${g.length} ghost${g.length !== 1 ? 's' : ''} detected`;
            const types = [...new Set(g.map(x => x.type || x.name || x.id).filter(Boolean))];
            if (ghostsTypes) ghostsTypes.textContent = types.length ? `Types of ghosts: ${types.join(', ')}` : 'Types of ghosts: None';
            if (ghostsDescription) ghostsDescription.textContent = g.length ? `Description: ${g.map(x => x.description).filter(Boolean).join(' ; ')}` : 'Description: -';
            if (ghostsList) {
                ghostsList.innerHTML = '';
                g.forEach(ghost => {
                    const li = document.createElement('li');
                    const title = ghost.name || ghost.id || 'Unknown';
                    const desc = ghost.description ? ` — ${ghost.description}` : '';
                    const danger = typeof ghost.danger === 'number' ? ` (danger: ${ghost.danger})` : '';
                    li.textContent = title + desc + danger;
                    ghostsList.appendChild(li);
                });
            }
        };

        select.addEventListener('change', updatePreview);

        if (submit) {
            submit.addEventListener('click', e => {
                e.preventDefault();
                alert('Submitted location: ' + (select.value || 'unknown'));
            });
        }

        if (scanBtn) {
            scanBtn.addEventListener('click', () => {
                if (!ghostsData.length) {
                    updateGhostsInfo([]);
                    if (ghostsContainer) ghostsContainer.style.display = 'block';
                    return;
                }

                const selectedLocation = select.value || 'unknown';
                const matching = ghostsData.filter(g => matchesLocation(g, selectedLocation));

                if (!matching.length) {
                    updateGhostsInfo([]);
                    if (ghostsDescription) ghostsDescription.textContent = 'Description: No ghosts prefer this location.';
                    if (ghostsContainer) ghostsContainer.style.display = 'block';
                    return;
                }

                const maxToFind = Math.min(3, matching.length);
                const count = Math.floor(Math.random() * maxToFind) + 1;
                const found = sample(matching, count);

                updateGhostsInfo(found);
                if (ghostsContainer) ghostsContainer.style.display = 'block';
            });
        }

        if (viewGhostsBtn) {
            viewGhostsBtn.addEventListener('click', () => {
                if (ghostsContainer) ghostsContainer.style.display = 'block';
            });
        }

        updatePreview();
    });
