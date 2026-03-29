document.addEventListener('DOMContentLoaded', () => {
    const themeToggle = document.getElementById('theme-toggle');
    const body = document.body;

    const manageButton = document.getElementById('manage-profiles');
    const modal = document.getElementById('profile-manager-modal');
    const closeManager = document.getElementById('close-manager');
    const manageList = document.getElementById('manage-list');
    const addProfileButton = document.getElementById('add-profile');
    const newProfileNameInput = document.getElementById('new-profile-name');

    const defaultProfiles = [
        { name: 'Ana', image: './assets/perfil-1.jpg' },
        { name: 'Lucas', image: './assets/perfil-2.jpg' },
        { name: 'Mariana', image: './assets/perfil-3.jpg' },
        { name: 'Pedro', image: './assets/perfil-4.jpg' },
        { name: 'Juliana', image: './assets/perfil-5.jpg' },
        { name: 'Rafael', image: './assets/perfil-6.jpg' },
    ];

    let profiles = loadProfiles();

    function loadProfiles() {
        try {
            const stored = JSON.parse(localStorage.getItem('profiles'));
            if (Array.isArray(stored) && stored.length > 0) {
                return stored;
            }
        } catch (err) {
            console.warn('Falha ao carregar perfis:', err);
        }
        localStorage.setItem('profiles', JSON.stringify(defaultProfiles));
        return [...defaultProfiles];
    }

    function saveProfiles() {
        localStorage.setItem('profiles', JSON.stringify(profiles));
    }

    let selectedProfile = null;

    function renderProfiles() {
        const profilesList = document.querySelector('.profiles');
        profilesList.innerHTML = '';
        profiles.forEach((profile, index) => {
            const li = document.createElement('li');
            li.className = 'profile';
            li.setAttribute('role', 'listitem');

            const img = document.createElement('img');
            img.src = profile.image;
            img.alt = `Perfil ${profile.name}`;
            img.setAttribute('aria-label', `Selecionar perfil ${profile.name}`);
            img.tabIndex = 0;
            img.addEventListener('click', () => {
                selectedProfile = profile;
                showCatalogo(profile);
            });

            const span = document.createElement('span');
            span.textContent = profile.name;

            li.appendChild(img);
            li.appendChild(span);
            profilesList.appendChild(li);
        });
    }

    function showCatalogo(profile) {
        const chosen = profile || selectedProfile;
        if (chosen) {
            localStorage.setItem('perfilAtivoNome', chosen.name);
            // Ajusta o caminho da imagem para ser válido também em catalogo/catalogo.html
            let imagePath = chosen.image;
            if (imagePath.startsWith('./')) {
                imagePath = '../' + imagePath.slice(2);
            }
            localStorage.setItem('perfilAtivoImagem', imagePath);
        }
        window.location.href = './catalogo/catalogo.html';
    }

    function showProfiles() {
        document.querySelector('section[aria-labelledby="perfil-title"]').classList.remove('hidden');
        document.getElementById('catalogo-section').classList.add('hidden');
        selectedProfile = null;
    }

    // Event listeners
    document.getElementById('back-to-profiles').addEventListener('click', showProfiles);

    document.querySelectorAll('.catalogo-item').forEach(item => {
        item.addEventListener('click', () => {
            if (selectedProfile) {
                alert(`Assistindo como ${selectedProfile.name}`);
            }
        });
    });

    function renderManager() {
        manageList.innerHTML = '';

        if (profiles.length === 0) {
            const emptyItem = document.createElement('li');
            emptyItem.textContent = 'Nenhum perfil disponível. Adicione um novo perfil.';
            emptyItem.style.padding = '0.6rem';
            manageList.appendChild(emptyItem);
            return;
        }

        profiles.forEach((profile, index) => {
            const li = document.createElement('li');
            li.className = 'manage-item';

            const nameInput = document.createElement('input');
            nameInput.value = profile.name;
            nameInput.setAttribute('aria-label', `Nome do perfil ${profile.name}`);
            nameInput.addEventListener('change', () => {
                const value = nameInput.value.trim();
                if (value === '') {
                    nameInput.value = profiles[index].name;
                    return;
                }
                profiles[index].name = value;
                saveProfiles();
                renderProfiles();
            });

            const deleteBtn = document.createElement('button');
            deleteBtn.type = 'button';
            deleteBtn.textContent = 'Excluir';
            deleteBtn.addEventListener('click', () => {
                if (!confirm(`Deseja excluir o perfil '${profile.name}'?`)) return;
                profiles.splice(index, 1);
                saveProfiles();
                renderProfiles();
                renderManager();
            });

            li.appendChild(nameInput);
            li.appendChild(deleteBtn);
            manageList.appendChild(li);
        });
    }

    function openModal() {
        modal.classList.remove('hidden');
        modal.setAttribute('aria-hidden', 'false');
        renderManager();
        newProfileNameInput.value = '';
        newProfileNameInput.focus();
    }

    function closeModal() {
        modal.classList.add('hidden');
        modal.setAttribute('aria-hidden', 'true');
        manageButton.focus();
    }

    manageButton.addEventListener('click', openModal);
    closeManager.addEventListener('click', closeModal);

    modal.addEventListener('click', (event) => {
        if (event.target === modal) {
            closeModal();
        }
    });

    addProfileButton.addEventListener('click', () => {
        const name = newProfileNameInput.value.trim();
        if (!name) {
            alert('Digite um nome para o novo perfil.');
            newProfileNameInput.focus();
            return;
        }

        const nextImage = `./assets/perfil-${(profiles.length % 6) + 1}.jpg`;
        profiles.push({ name, image: nextImage });
        saveProfiles();
        renderProfiles();
        renderManager();
        newProfileNameInput.value = '';
        newProfileNameInput.focus();
    });

    function toggleTheme() {
        const currentTheme = body.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        body.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        updateIcon(newTheme);
    }

    function updateIcon(theme) {
        themeToggle.textContent = theme === 'dark' ? '🌙' : '☀️';
    }

    const savedTheme = localStorage.getItem('theme') || 'dark';
    body.setAttribute('data-theme', savedTheme);
    updateIcon(savedTheme);

    themeToggle.addEventListener('click', toggleTheme);

    renderProfiles();
});