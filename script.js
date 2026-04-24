document.addEventListener('DOMContentLoaded', function() {
    initTheme();
    initTypeSelector();
    initTabs();
    initTags();
    initFormSubmissions();
    initNavigation();
    initProfile();
    const telefone = document.getElementById('telefone');
    if (telefone) {
        telefone.addEventListener('input', function(event) {
            this.value = this.value.replace(/[^0-9]/g, '');
        });
    }
});

function initTheme() {
    const themeBtn = document.getElementById('themeBtn');
    if (!themeBtn) return;
    
    const currentTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', currentTheme);
    updateThemeIcon(currentTheme);
    
    themeBtn.addEventListener('click', function() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        updateThemeIcon(newTheme);
    });
}

function updateThemeIcon(theme) {
    const themeIcons = document.querySelectorAll('.theme-icon');
    themeIcons.forEach(icon => {
        icon.textContent = theme === 'dark' ? '☀️' : '🌙';
    });
}

function initTypeSelector() {
    const typeCards = document.querySelectorAll('.type-card');
    typeCards.forEach(card => {
        card.addEventListener('click', function() {
            typeCards.forEach(c => c.classList.remove('active'));
            this.classList.add('active');
        });
    });
}

function getUserType() {
    return localStorage.getItem('userType') || 'freelancer';
}

function setUserType(type) {
    localStorage.setItem('userType', type);
}

function initNavigation() {
    const bottomNav = document.getElementById('bottomNav');
    if (!bottomNav) {
        const existingNav = document.querySelector('.bottom-nav');
        if (!existingNav) return;
        existingNav.innerHTML = '';
        renderNavigation(existingNav);
        return;
    }
    renderNavigation(bottomNav);
}

function renderNavigation(container) {
    const userType = getUserType();
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    
    let navItems = [];
    
    navItems.push({
        icon: '👥',
        label: 'Comunidade',
        href: 'community.html',
        active: currentPage === 'community.html'
    });
    
    navItems.push({
        icon: '💬',
        label: 'Mensagens',
        href: 'messages.html',
        active: currentPage === 'messages.html'
    });
    
    if (userType === 'freelancer') {
        navItems.push({
            icon: '🔍',
            label: 'Vagas',
            href: 'browse-jobs.html',
            active: currentPage === 'browse-jobs.html'
        });
    } else {
        navItems.push({
            icon: '➕',
            label: 'Publicar',
            href: 'post-job.html',
            active: currentPage === 'post-job.html'
        });
    }
    
    navItems.push({
        icon: '⭐',
        label: 'Avaliações',
        href: 'ratings.html',
        active: currentPage === 'ratings.html'
    });
    
    navItems.push({
        icon: '👤',
        label: 'Perfil',
        href: 'profile.html',
        active: currentPage === 'profile.html'
    });
    
    container.innerHTML = navItems.map(item => `
        <a href="${item.href}" class="nav-item ${item.active ? 'active' : ''}">
            <span class="nav-icon">${item.icon}</span>
            <span>${item.label}</span>
        </a>
    `).join('');
}

function initProfile() {
    const userType = getUserType();
    const profileType = document.getElementById('profileType');
    const freelancerSection = document.getElementById('freelancerSection');
    const contractorSection = document.getElementById('contractorSection');
    
    if (profileType) {
        profileType.textContent = userType === 'freelancer' ? 'Freelancer' : 'Contratante';
    }
    
    if (freelancerSection && contractorSection) {
        if (userType === 'freelancer') {
            freelancerSection.style.display = 'block';
            contractorSection.style.display = 'none';
        } else {
            freelancerSection.style.display = 'none';
            contractorSection.style.display = 'block';
        }
    }
}

function initTabs() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    tabBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const tab = this.getAttribute('data-tab');
            tabBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
        });
    });
}

function initTags() {
    const skillsInput = document.getElementById('skillsInput');
    const tagsContainer = document.getElementById('tagsContainer');
    
    if (!skillsInput || !tagsContainer) return;
    
    skillsInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            const value = this.value.trim();
            if (value) {
                addTag(value, tagsContainer);
                this.value = '';
            }
        }
    });
}

function addTag(text, container) {
    const tag = document.createElement('div');
    tag.className = 'tag-item';
    tag.innerHTML = `
        <span>${text}</span>
        <button type="button" class="tag-remove" onclick="this.parentElement.remove()">×</button>
    `;
    container.appendChild(tag);
}

function initFormSubmissions() {
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        form.addEventListener('submit', async function(e) {
            e.preventDefault();
            if (form.classList.contains('login-form')) {
                // LOGIN USUÁRIO PELO BACKEND
                const email = form.querySelector('input[type=email]').value;
                const senha = form.querySelector('input[type=password]').value;
                try {
                    const resp = await fetch('/api/login', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ email, senha })
                    });
                    const data = await resp.json();
                    if (resp.ok && data.sucesso) {
                        window.location.href = 'community.html';
                    } else {
                        alert(data.erro || 'Falha no login!');
                    }
                } catch (err) {
                    alert('Erro ao conectar com o servidor.');
                }
            } else if (form.classList.contains('register-form')) {
                // CADASTRA USUÁRIO PELO BACKEND
                const nome = form.querySelector('input[placeholder="Nome completo"]').value;
                const email = form.querySelector('input[type=email]').value;
                const telefone = form.querySelector('#telefone').value;
                const senha = form.querySelector('input[placeholder="Senha"]').value;
                const confirmSenha = form.querySelector('input[placeholder="Confirmar senha"]').value;
                const activeTypeCard = document.querySelector('.type-card.active');
                const tipo = activeTypeCard ? activeTypeCard.getAttribute('data-type') : 'freelancer';
                if (senha !== confirmSenha) {
                    alert('As senhas não conferem!');
                    return;
                }
                try {
                    const resp = await fetch('/api/register', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ nome, email, telefone, senha, tipo })
                    });
                    const data = await resp.json();
                    if (resp.ok && data.sucesso) {
                        window.location.href = 'community.html';
                    } else {
                        alert(data.erro || 'Erro ao cadastrar usuário!');
                    }
                } catch (err) {
                    alert('Erro ao conectar com o servidor.');
                }
            } else if (form.classList.contains('job-form')) {
                // Envia os dados do formulário para o backend Flask
                const formData = new FormData(form);
                const data = {};
                formData.forEach((v, k) => data[k] = v);
                try {
                    const resp = await fetch('/api/post-job', {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(data)
                    });
                    const result = await resp.json();
                    if (result.sucesso) {
                        alert('Vaga publicada com sucesso!');
                        form.reset();
                        const tagsContainer = document.getElementById('tagsContainer');
                        if (tagsContainer) {
                            tagsContainer.innerHTML = '';
                        }
                    } else {
                        alert('Erro ao publicar vaga!');
                    }
                } catch (err) {
                    alert('Falha de conexão com o backend!');
                }
            }
        });
    });
}

const applyButtons = document.querySelectorAll('.btn-apply');
applyButtons.forEach(btn => {
    btn.addEventListener('click', function() {
        const originalText = this.textContent;
        this.textContent = 'Candidatado!';
        this.style.background = '#4CAF50';
        this.disabled = true;
        
        setTimeout(() => {
            this.textContent = originalText;
            this.style.background = '';
            this.disabled = false;
        }, 2000);
    });
});

const filterButtons = document.querySelectorAll('.filter-btn');
filterButtons.forEach(btn => {
    btn.addEventListener('click', function() {
        const parent = this.parentElement;
        const siblings = parent.querySelectorAll('.filter-btn');
        siblings.forEach(b => b.classList.remove('active'));
        this.classList.add('active');
    });
});

const actionButtons = document.querySelectorAll('.action-btn');
actionButtons.forEach(btn => {
    btn.addEventListener('click', function() {
        const text = this.textContent;
        if (text.includes('👍')) {
            const count = parseInt(text.match(/\d+/)?.[0] || 0);
            this.textContent = `👍 ${count + 1}`;
        }
    });
});

