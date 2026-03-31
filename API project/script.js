    document.addEventListener('DOMContentLoaded', () => {
        const select = document.getElementById('location-select');
        const img = document.getElementById('location-image');
        const nameEl = document.getElementById('location-name');
        const submit = document.getElementById('submit-btn');
        const scanButton = document.getElementById('scan-btn');
        const viewGhostsButton = document.getElementById('view-ghosts-btn');
        const ghostsContainer = document.getElementById('ghosts-container');
        const ghostsList = document.getElementById('ghosts-list');
        const ghostsCount = document.getElementById('ghosts-count');
        const ghostsTypes = document.getElementById('ghosts-types');
        const ghostsDescription = document.getElementById('ghosts-description');

        if (!select) return;

        let ghostsData = [];

        if (scanButton) scanButton.disabled = true;

        fetch('data.json')
            .then(res => {
                if (!res.ok) throw new Error('Failed to load data.json');
                return res.json();
            })
            .then(data => {

                if (Array.isArray(data)) ghostsData = data;
            })
            .catch(err => {
                console.error('Error loading ghosts data:', err);
                ghostsData = [];
            })
            .finally(() => {
                if (scanButton) scanButton.disabled = false;
            });

        function updatePreview() {
            const option = select.options[select.selectedIndex] || {};
            const src = option.dataset ? (option.dataset.img || 'static/location_unknown.png') : 'static/location_unknown.png';
            if (img) img.src = src;
            if (nameEl) nameEl.textContent = 'Selected location: ' + (option.text || 'Unknown');
        }

        select.addEventListener('change', updatePreview);

        if (submit) {
            submit.addEventListener('click', (e) => {
                e.preventDefault();
                const selected = select.value;
                alert('Submitted location: ' + selected);
            });
        }

        if (ghostsContainer) ghostsContainer.style.display = 'none';

        function shuffle(array) {
            const a = array.slice();
            for (let i = a.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [a[i], a[j]] = [a[j], a[i]];
            }
            return a;
        }

        function getRandomSample(arr, n) {
            const maxN = Math.min(n, arr.length);
            return shuffle(arr).slice(0, maxN);
        }

        const locationToEnvironments = {
            mansion: ['old_houses', 'houses', 'historic_sites', 'mansion'],
            asylum: ['schools', 'sites_of_violence', 'workplaces'],
            farm: ['remote_villages', 'occupied_homes', 'family_homes', 'farm'],
            basement: ['underground_structures', 'basement'],
            unknown: []
        };

        function ghostMatchesLocation(ghost, selectedLocation) {
            if (!ghost || !Array.isArray(ghost.preferred_environment)) return false;
            const envs = locationToEnvironments[selectedLocation] || [];
            return ghost.preferred_environment.some(p => envs.includes(p));
        }

        function weightedSampleWithoutReplacement(items, n, selectedLocation) {
            if (!Array.isArray(items) || items.length === 0) return [];
            const envs = locationToEnvironments[selectedLocation] || [];

            if (envs.length === 0) return getRandomSample(items, n);

            const pool = [];
            items.forEach(it => {
                const weight = ghostMatchesLocation(it, selectedLocation) ? 3 : 1;
                for (let i = 0; i < weight; i++) pool.push(it);
            });

            const shuffledPool = shuffle(pool);
            const picked = [];
            const seen = new Set();
            for (let i = 0; i < shuffledPool.length && picked.length < n; i++) {
                const id = shuffledPool[i].id || JSON.stringify(shuffledPool[i]);
                if (!seen.has(id)) {
                    picked.push(shuffledPool[i]);
                    seen.add(id);
                }
            }

            return picked;
        }

        function updateGhostsInfo(ghosts) {
            if (!ghostsCount || !ghostsTypes || !ghostsDescription || !ghostsList) return;

            ghostsCount.textContent = `${ghosts.length} ghost${ghosts.length !== 1 ? 's' : ''} detected`;

            const types = [...new Set(ghosts.map(g => (g.type || g.name || g.id)).filter(Boolean))];
            ghostsTypes.textContent = types.length ? `Types of ghosts: ${types.join(', ')}` : 'Types of ghosts: None';

            ghostsDescription.textContent = ghosts.length ? `Description: ${ghosts.map(g => g.description).filter(Boolean).join(' ; ')}` : 'Description: -';

            ghostsList.innerHTML = '';
            ghosts.forEach(ghost => {
                const li = document.createElement('li');
                const title = ghost.name || ghost.id || 'Unknown';
                const desc = ghost.description ? ` — ${ghost.description}` : '';
                const danger = typeof ghost.danger === 'number' ? ` (danger: ${ghost.danger})` : '';
                li.textContent = title + desc + danger;
                ghostsList.appendChild(li);
            });
        }

        if (scanButton) {
            scanButton.addEventListener('click', () => {
                if (!Array.isArray(ghostsData) || ghostsData.length === 0) {
                    updateGhostsInfo([]);
                    if (ghostsContainer) ghostsContainer.style.display = 'block';
                    return;
                }

                const selectedLocation = select.value || 'unknown';

                // Only allow ghosts that prefer the selected location's environments
                const matchingGhosts = ghostsData.filter(g => ghostMatchesLocation(g, selectedLocation));

                if (!matchingGhosts.length) {
                    // No ghosts prefer this location
                    updateGhostsInfo([]);
                    if (ghostsDescription) ghostsDescription.textContent = 'Description: No ghosts prefer this location.';
                    if (ghostsContainer) ghostsContainer.style.display = 'block';
                    return;
                }

                const maxToFind = Math.min(3, matchingGhosts.length);
                const count = Math.floor(Math.random() * maxToFind) + 1;

                // Sample uniformly from matching ghosts
                const found = getRandomSample(matchingGhosts, count);
                updateGhostsInfo(found);
                if (ghostsContainer) ghostsContainer.style.display = 'block';
            });
        }

        if (viewGhostsButton) {
            viewGhostsButton.addEventListener('click', () => {
                if (ghostsContainer) ghostsContainer.style.display = 'block';
            });
        }

        updatePreview();
    });

    updatePreview();