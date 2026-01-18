// ============================================
// FONDOS NO REEMBOLSABLES XD
// Frontend JavaScript Application
// ============================================

const API_BASE_URL = 'http://localhost:3000';

// State
let convocatorias = [];
let paises = [];
let categorias = [];
let filteredConvocatorias = [];

// DOM Elements
const elements = {
    searchInput: document.getElementById('searchInput'),
    filterPais: document.getElementById('filterPais'),
    filterCategoria: document.getElementById('filterCategoria'),
    filterMonto: document.getElementById('filterMonto'),
    btnLimpiarFiltros: document.getElementById('btnLimpiarFiltros'),
    convocatoriasGrid: document.getElementById('convocatoriasGrid'),
    categoriasGrid: document.getElementById('categoriasGrid'),
    loadingState: document.getElementById('loadingState'),
    emptyState: document.getElementById('emptyState'),
    resultsCount: document.getElementById('resultsCount'),
    navbar: document.getElementById('navbar'),
    backToTop: document.getElementById('backToTop'),
    navToggle: document.getElementById('navToggle'),
    statConvocatorias: document.getElementById('statConvocatorias'),
    statPaises: document.getElementById('statPaises'),
    statMonto: document.getElementById('statMonto'),
    particles: document.getElementById('particles')
};

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    initParticles();
    initScrollEffects();
    initEventListeners();
    loadInitialData();
});

// ============================================
// API FUNCTIONS
// ============================================

async function fetchAPI(endpoint) {
    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`);
        if (!response.ok) throw new Error('Error en la API');
        return await response.json();
    } catch (error) {
        console.error(`Error fetching ${endpoint}:`, error);
        return null;
    }
}

async function loadInitialData() {
    showLoading(true);

    try {
        // Load all data in parallel
        const [convocatoriasData, paisesData, categoriasData, estadisticas] = await Promise.all([
            fetchAPI('/convocatorias'),
            fetchAPI('/paises'),
            fetchAPI('/categorias'),
            fetchAPI('/estadisticas')
        ]);

        // Use sample data if API fails
        convocatorias = convocatoriasData || getSampleConvocatorias();
        paises = paisesData || getSamplePaises();
        categorias = categoriasData || getSampleCategorias();

        // Populate filters
        populateFilters();

        // Render categories
        renderCategorias();

        // Render convocatorias
        filterAndRenderConvocatorias();

        // Update statistics with animation
        if (estadisticas) {
            animateStats(estadisticas);
        } else {
            animateStats({
                total_convocatorias: convocatorias.length,
                total_paises: paises.length,
                monto_total: convocatorias.reduce((sum, c) => sum + (c.monto_maximo || 0), 0)
            });
        }

    } catch (error) {
        console.error('Error loading data:', error);
        // Use sample data as fallback
        convocatorias = getSampleConvocatorias();
        paises = getSamplePaises();
        categorias = getSampleCategorias();
        populateFilters();
        renderCategorias();
        filterAndRenderConvocatorias();
    }

    showLoading(false);
}

// ============================================
// RENDERING FUNCTIONS
// ============================================

function renderConvocatorias(data) {
    const grid = elements.convocatoriasGrid;

    if (!data || data.length === 0) {
        grid.innerHTML = '';
        elements.emptyState.style.display = 'block';
        elements.resultsCount.textContent = 'No se encontraron convocatorias';
        return;
    }

    elements.emptyState.style.display = 'none';
    elements.resultsCount.textContent = `Mostrando ${data.length} convocatoria${data.length !== 1 ? 's' : ''}`;

    grid.innerHTML = data.map((conv, index) => {
        // Calculate days remaining
        const daysRemaining = conv.fecha_fin ? getDaysRemaining(conv.fecha_fin) : null;
        const isOpen = daysRemaining === null || daysRemaining > 0;

        // Simulate premium lock (every 4th item)
        const isPremium = index % 4 === 3;

        // Calculate financing percentage (simulated)
        const financingPercent = Math.floor(Math.random() * 60) + 40;

        return `
    <article class="convocatoria-card ${isPremium ? 'premium-lock' : ''}" style="animation: fadeInUp 0.4s ease-out ${index * 0.05}s backwards">
      <div class="convocatoria-image-container">
        <img 
          src="${conv.imagen_url || getDefaultImage(conv.categoria_id)}" 
          alt="${conv.titulo}"
          class="convocatoria-image"
          onerror="this.src='https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=600'"
        >
        ${conv.destacada ? '<span class="convocatoria-featured-badge">⭐ Destacada</span>' : ''}
      </div>
      <div class="convocatoria-content">
        <div class="convocatoria-badges">
          <span class="badge ${isOpen ? 'badge-open' : 'badge-closed'}">${isOpen ? '✓ Abierta' : '✕ Cerrada'}</span>
          ${daysRemaining !== null && isOpen ? `<span class="badge badge-days">🕒 ${daysRemaining} días</span>` : ''}
          <span class="badge badge-financing">📊 ${financingPercent}%</span>
          ${isPremium ? '<span class="badge badge-premium">🔒 Premium</span>' : ''}
        </div>
        <div class="convocatoria-meta">
          <span class="meta-tag">${conv.pais_nombre || getPaisNombre(conv.pais_id)}</span>
          <span class="meta-tag">•</span>
          <span class="meta-tag">${conv.categoria_icono || '📂'} ${conv.categoria_nombre || getCategoriaNombre(conv.categoria_id)}</span>
          <span class="meta-tag">•</span>
          <span class="meta-tag">${conv.institucion || 'Institución'}</span>
        </div>
        <h3 class="convocatoria-title">${conv.titulo}</h3>
        <p class="convocatoria-description">${conv.descripcion || 'Descripción no disponible'}</p>
        <div class="convocatoria-footer">
          <div class="convocatoria-amount">
            <span class="amount-label">Monto máximo</span>
            <span class="amount-value">${formatMonto(conv.monto_maximo, conv.moneda)}</span>
          </div>
          <a href="${conv.url_convocatoria || '#'}" target="_blank" class="convocatoria-cta">
            Ver Detalles →
          </a>
        </div>
        ${isPremium ? `
        <div class="premium-overlay">
          <span class="lock-icon">🔒</span>
          <button class="unlock-btn" onclick="alert('¡Suscríbete para desbloquear!')">Desbloquear con Suscripción</button>
        </div>
        ` : ''}
      </div>
    </article>
  `;
    }).join('');
}

// Helper function to calculate days remaining
function getDaysRemaining(fechaFin) {
    const end = new Date(fechaFin);
    const today = new Date();
    const diffTime = end - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
}

function renderCategorias() {
    const grid = elements.categoriasGrid;
    if (!grid) return;

    const categoriasToRender = categorias.length > 0 ? categorias : getSampleCategorias();

    grid.innerHTML = categoriasToRender.map((cat, index) => {
        const count = convocatorias.filter(c => c.categoria_id === cat.id).length;
        return `
      <div class="category-card" 
           data-categoria-id="${cat.id}"
           style="animation: fadeInUp 0.4s ease-out ${index * 0.05}s backwards">
        <span class="category-icon">${cat.icono || '📂'}</span>
        <h4 class="category-name">${cat.nombre}</h4>
        <span class="category-count">${count} convocatoria${count !== 1 ? 's' : ''}</span>
      </div>
    `;
    }).join('');

    // Add click events to category cards
    grid.querySelectorAll('.category-card').forEach(card => {
        card.addEventListener('click', () => {
            const catId = card.dataset.categoriaId;

            // Toggle active state
            grid.querySelectorAll('.category-card').forEach(c => c.classList.remove('active'));
            card.classList.add('active');

            // Update filter and scroll to convocatorias
            elements.filterCategoria.value = catId;
            filterAndRenderConvocatorias();

            document.getElementById('convocatorias').scrollIntoView({ behavior: 'smooth' });
        });
    });
}

function populateFilters() {
    // Populate países filter
    const paisesToRender = paises.length > 0 ? paises : getSamplePaises();
    elements.filterPais.innerHTML = '<option value="">🌎 Todos los países</option>' +
        paisesToRender.map(p => `<option value="${p.id}">${p.bandera_emoji || '🏳️'} ${p.nombre}</option>`).join('');

    // Populate categorías filter
    const categoriasToRender = categorias.length > 0 ? categorias : getSampleCategorias();
    elements.filterCategoria.innerHTML = '<option value="">📂 Todas las categorías</option>' +
        categoriasToRender.map(c => `<option value="${c.id}">${c.icono || '📂'} ${c.nombre}</option>`).join('');
}

// ============================================
// FILTERING
// ============================================

function filterAndRenderConvocatorias() {
    const searchTerm = elements.searchInput.value.toLowerCase().trim();
    const paisId = elements.filterPais.value;
    const categoriaId = elements.filterCategoria.value;
    const montoMax = elements.filterMonto.value;

    filteredConvocatorias = convocatorias.filter(conv => {
        // Search filter
        if (searchTerm) {
            const searchFields = [
                conv.titulo,
                conv.descripcion,
                conv.institucion,
                conv.pais_nombre,
                conv.categoria_nombre
            ].filter(Boolean).join(' ').toLowerCase();

            if (!searchFields.includes(searchTerm)) {
                return false;
            }
        }

        // País filter
        if (paisId && conv.pais_id !== parseInt(paisId)) {
            return false;
        }

        // Categoría filter
        if (categoriaId && conv.categoria_id !== parseInt(categoriaId)) {
            return false;
        }

        // Monto filter
        if (montoMax && conv.monto_minimo > parseInt(montoMax)) {
            return false;
        }

        return true;
    });

    renderConvocatorias(filteredConvocatorias);
}

function clearFilters() {
    elements.searchInput.value = '';
    elements.filterPais.value = '';
    elements.filterCategoria.value = '';
    elements.filterMonto.value = '';

    // Remove active state from category cards
    elements.categoriasGrid.querySelectorAll('.category-card').forEach(c => c.classList.remove('active'));

    filterAndRenderConvocatorias();
}

// ============================================
// EVENT LISTENERS
// ============================================

function initEventListeners() {
    // Search with debounce
    let searchTimeout;
    elements.searchInput.addEventListener('input', () => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(filterAndRenderConvocatorias, 300);
    });

    // Filters
    elements.filterPais.addEventListener('change', filterAndRenderConvocatorias);
    elements.filterCategoria.addEventListener('change', filterAndRenderConvocatorias);
    elements.filterMonto.addEventListener('change', filterAndRenderConvocatorias);
    elements.btnLimpiarFiltros.addEventListener('click', clearFilters);

    // Mobile nav toggle
    if (elements.navToggle) {
        elements.navToggle.addEventListener('click', () => {
            // Add mobile menu logic here if needed
        });
    }

    // Back to top
    if (elements.backToTop) {
        elements.backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });
}

// ============================================
// SCROLL EFFECTS
// ============================================

function initScrollEffects() {
    let ticking = false;

    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                updateScrollEffects();
                ticking = false;
            });
            ticking = true;
        }
    });
}

function updateScrollEffects() {
    const scrollY = window.scrollY;

    // Navbar background
    if (elements.navbar) {
        elements.navbar.classList.toggle('scrolled', scrollY > 50);
    }

    // Back to top button
    if (elements.backToTop) {
        elements.backToTop.classList.toggle('visible', scrollY > 500);
    }
}

// ============================================
// PARTICLES ANIMATION
// ============================================

function initParticles() {
    const container = elements.particles;
    if (!container) return;

    const particleCount = 30;

    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = `${Math.random() * 100}%`;
        particle.style.top = `${Math.random() * 100}%`;
        particle.style.animationDelay = `${Math.random() * 20}s`;
        particle.style.animationDuration = `${15 + Math.random() * 10}s`;
        container.appendChild(particle);
    }
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

function showLoading(show) {
    if (elements.loadingState) {
        elements.loadingState.style.display = show ? 'flex' : 'none';
    }
    if (elements.convocatoriasGrid) {
        elements.convocatoriasGrid.style.display = show ? 'none' : 'grid';
    }
}

function formatMonto(monto, moneda = 'USD') {
    if (!monto) return 'Variable';
    return new Intl.NumberFormat('es-PE', {
        style: 'currency',
        currency: moneda,
        maximumFractionDigits: 0
    }).format(monto);
}

function animateStats(stats) {
    animateNumber(elements.statConvocatorias, stats.total_convocatorias || 0);
    animateNumber(elements.statPaises, stats.total_paises || 0);

    const montoAnimated = stats.monto_total || 0;
    animateNumber(elements.statMonto, montoAnimated, true);
}

function animateNumber(element, target, isMoney = false) {
    if (!element) return;

    const duration = 2000;
    const start = 0;
    const startTime = performance.now();

    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // Easing function
        const easeOutQuart = 1 - Math.pow(1 - progress, 4);
        const current = Math.floor(start + (target - start) * easeOutQuart);

        if (isMoney) {
            element.textContent = '$' + current.toLocaleString();
        } else {
            element.textContent = current.toLocaleString();
        }

        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }

    requestAnimationFrame(update);
}

function getDefaultImage(categoriaId) {
    const images = {
        1: 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=600',
        2: 'https://images.unsplash.com/photo-1664575602554-2087b04935a5?w=600',
        3: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=600',
        4: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=600',
        5: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=600',
        6: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=600',
        7: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=600',
        8: 'https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=600',
        9: 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=600',
        10: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=600'
    };
    return images[categoriaId] || images[1];
}

function getPaisNombre(paisId) {
    const pais = paises.find(p => p.id === paisId);
    return pais ? pais.nombre : 'Internacional';
}

function getCategoriaNombre(categoriaId) {
    const categoria = categorias.find(c => c.id === categoriaId);
    return categoria ? categoria.nombre : 'General';
}

// ============================================
// SAMPLE DATA (Fallback when API is unavailable)
// ============================================

function getSamplePaises() {
    return [
        { id: 1, nombre: 'Perú', codigo: 'PE', bandera_emoji: '🇵🇪' },
        { id: 2, nombre: 'México', codigo: 'MX', bandera_emoji: '🇲🇽' },
        { id: 3, nombre: 'Colombia', codigo: 'CO', bandera_emoji: '🇨🇴' },
        { id: 4, nombre: 'Argentina', codigo: 'AR', bandera_emoji: '🇦🇷' },
        { id: 5, nombre: 'Chile', codigo: 'CL', bandera_emoji: '🇨🇱' },
        { id: 6, nombre: 'Bolivia', codigo: 'BO', bandera_emoji: '🇧🇴' },
        { id: 7, nombre: 'Ecuador', codigo: 'EC', bandera_emoji: '🇪🇨' },
        { id: 8, nombre: 'Brasil', codigo: 'BR', bandera_emoji: '🇧🇷' },
        { id: 9, nombre: 'América Latina', codigo: 'LA', bandera_emoji: '🌎' }
    ];
}

function getSampleCategorias() {
    return [
        { id: 1, nombre: 'Emprendedores', icono: '🚀', descripcion: 'Capital semilla y financiamiento para nuevos negocios' },
        { id: 2, nombre: 'PYMES', icono: '🏢', descripcion: 'Apoyo a pequeñas y medianas empresas' },
        { id: 3, nombre: 'Agroindustria', icono: '🌾', descripcion: 'Fondos para el sector agrícola' },
        { id: 4, nombre: 'Educación', icono: '📚', descripcion: 'Becas y fondos educativos' },
        { id: 5, nombre: 'Medio Ambiente', icono: '🌿', descripcion: 'Proyectos de conservación' },
        { id: 6, nombre: 'Tecnología', icono: '💻', descripcion: 'Innovación y desarrollo tecnológico' },
        { id: 7, nombre: 'Salud', icono: '🏥', descripcion: 'Proyectos de salud y bienestar' },
        { id: 8, nombre: 'ONG y OSC', icono: '🤝', descripcion: 'Fondos para organizaciones sin fines de lucro' },
        { id: 9, nombre: 'Cultura', icono: '🎨', descripcion: 'Arte, cultura y patrimonio' },
        { id: 10, nombre: 'Energías Renovables', icono: '⚡', descripcion: 'Energía solar, eólica y alternativas' }
    ];
}

function getSampleConvocatorias() {
    return [
        {
            id: 1,
            titulo: 'Subvenciones para Emprendedores CEC 2025',
            descripcion: 'La Comisión de Cooperación Ambiental abre su convocatoria NAPECA para financiar iniciativas de economía circular lideradas por comunidades.',
            pais_id: 9,
            pais_nombre: 'América Latina',
            categoria_id: 1,
            categoria_nombre: 'Emprendedores',
            categoria_icono: '🚀',
            monto_minimo: 50000,
            monto_maximo: 150000,
            moneda: 'USD',
            institucion: 'CEC',
            url_convocatoria: 'https://www.cec.org/',
            imagen_url: 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=600',
            destacada: true
        },
        {
            id: 2,
            titulo: 'Fondo Global para Educación y Deporte - FIFA',
            descripcion: 'Financia organizaciones comunitarias que amplían el acceso a educación de calidad y deporte en comunidades vulnerables.',
            pais_id: 9,
            pais_nombre: 'América Latina',
            categoria_id: 4,
            categoria_nombre: 'Educación',
            categoria_icono: '📚',
            monto_minimo: 100000,
            monto_maximo: 250000,
            moneda: 'USD',
            institucion: 'FIFA Foundation',
            url_convocatoria: 'https://www.fifa.com/',
            imagen_url: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=600',
            destacada: true
        },
        {
            id: 3,
            titulo: 'Fondo para Conservación Ambiental - Nat Geo',
            descripcion: 'Convocatoria dirigida a iniciativas locales que impulsen soluciones ambientales innovadoras para un futuro sostenible.',
            pais_id: 9,
            pais_nombre: 'América Latina',
            categoria_id: 5,
            categoria_nombre: 'Medio Ambiente',
            categoria_icono: '🌿',
            monto_minimo: 5000,
            monto_maximo: 10000,
            moneda: 'USD',
            institucion: 'National Geographic',
            url_convocatoria: 'https://www.nationalgeographic.org/',
            imagen_url: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=600',
            destacada: false
        },
        {
            id: 4,
            titulo: 'Apoyo Empresas - Generación de Empleo',
            descripcion: 'Apoyo a empresas escalables en mercados emergentes con inversiones para generar empleo y oportunidades.',
            pais_id: 9,
            pais_nombre: 'América Latina',
            categoria_id: 2,
            categoria_nombre: 'PYMES',
            categoria_icono: '🏢',
            monto_minimo: 100000,
            monto_maximo: 400000,
            moneda: 'USD',
            institucion: 'Genem Foundation',
            url_convocatoria: 'https://genemfoundation.org/',
            imagen_url: 'https://images.unsplash.com/photo-1664575602554-2087b04935a5?w=600',
            destacada: true
        },
        {
            id: 5,
            titulo: 'Fondo IFAD Agricultura Familiar - Perú',
            descripcion: 'Financiamiento para pequeños agricultores y cooperativas agrícolas que buscan mejorar su productividad.',
            pais_id: 1,
            pais_nombre: 'Perú',
            categoria_id: 3,
            categoria_nombre: 'Agroindustria',
            categoria_icono: '🌾',
            monto_minimo: 25000,
            monto_maximo: 75000,
            moneda: 'USD',
            institucion: 'IFAD',
            url_convocatoria: 'https://www.ifad.org/',
            imagen_url: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=600',
            destacada: false
        },
        {
            id: 6,
            titulo: 'Becas de Innovación Tecnológica - Microsoft',
            descripcion: 'Programa de becas para startups tecnológicas con soluciones de inteligencia artificial y transformación digital.',
            pais_id: 9,
            pais_nombre: 'América Latina',
            categoria_id: 6,
            categoria_nombre: 'Tecnología',
            categoria_icono: '💻',
            monto_minimo: 15000,
            monto_maximo: 50000,
            moneda: 'USD',
            institucion: 'Microsoft for Startups',
            url_convocatoria: 'https://www.microsoft.com/',
            imagen_url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=600',
            destacada: false
        },
        {
            id: 7,
            titulo: 'Fondo de Salud Comunitaria - OPS',
            descripcion: 'Apoyo a proyectos de salud comunitaria, prevención de enfermedades y acceso a servicios de salud.',
            pais_id: 3,
            pais_nombre: 'Colombia',
            categoria_id: 7,
            categoria_nombre: 'Salud',
            categoria_icono: '🏥',
            monto_minimo: 30000,
            monto_maximo: 100000,
            moneda: 'USD',
            institucion: 'OPS/OMS',
            url_convocatoria: 'https://www.paho.org/',
            imagen_url: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=600',
            destacada: false
        },
        {
            id: 8,
            titulo: 'Programa Energías Limpias - México',
            descripcion: 'Financiamiento para proyectos de energía solar, eólica y biomasa en comunidades rurales de México.',
            pais_id: 2,
            pais_nombre: 'México',
            categoria_id: 10,
            categoria_nombre: 'Energías Renovables',
            categoria_icono: '⚡',
            monto_minimo: 20000,
            monto_maximo: 80000,
            moneda: 'USD',
            institucion: 'GIZ',
            url_convocatoria: 'https://www.giz.de/',
            imagen_url: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=600',
            destacada: true
        }
    ];
}

// ============================================
// AUTHENTICATION SYSTEM
// ============================================

// DOM Elements for Auth
const authElements = {
    authBtn: document.getElementById('authBtn'),
    authModal: document.getElementById('authModal'),
    modalClose: document.getElementById('modalClose'),
    // Tabs
    tabLogin: document.getElementById('tabLogin'),
    tabRegister: document.getElementById('tabRegister'),
    // Login form
    loginForm: document.getElementById('loginForm'),
    loginEmail: document.getElementById('loginEmail'),
    loginPassword: document.getElementById('loginPassword'),
    loginError: document.getElementById('loginError'),
    // Register form
    registerForm: document.getElementById('registerForm'),
    registerNombre: document.getElementById('registerNombre'),
    registerEmail: document.getElementById('registerEmail'),
    registerPassword: document.getElementById('registerPassword'),
    registerPassword2: document.getElementById('registerPassword2'),
    registerError: document.getElementById('registerError'),
    registerSuccess: document.getElementById('registerSuccess'),
    // Admin panel
    adminPanel: document.getElementById('adminPanel'),
    adminForm: document.getElementById('adminConvocatoriaForm'),
    formSuccess: document.getElementById('formSuccess'),
    formError: document.getElementById('formError'),
    adminPais: document.getElementById('adminPais'),
    adminCategoria: document.getElementById('adminCategoria')
};

// Check authentication on page load
function checkAuth() {
    const userRole = localStorage.getItem('userRole');
    const userName = localStorage.getItem('userName');

    if (userRole === 'admin') {
        // Show admin panel
        if (authElements.adminPanel) {
            authElements.adminPanel.style.display = 'block';
        }
        // Change button to logout
        if (authElements.authBtn) {
            authElements.authBtn.textContent = '🚪 Cerrar Sesión (' + userName + ')';
            authElements.authBtn.classList.add('logged-in');
        }
        // Populate admin form selects
        populateAdminSelects();
    } else if (userRole) {
        // Regular user logged in
        if (authElements.adminPanel) {
            authElements.adminPanel.style.display = 'none';
        }
        if (authElements.authBtn) {
            authElements.authBtn.textContent = '🚪 Cerrar Sesión (' + userName + ')';
            authElements.authBtn.classList.add('logged-in');
        }
    } else {
        // Not logged in
        if (authElements.adminPanel) {
            authElements.adminPanel.style.display = 'none';
        }
        if (authElements.authBtn) {
            authElements.authBtn.textContent = '🔐 Iniciar Sesión';
            authElements.authBtn.classList.remove('logged-in');
        }
    }
}

// Switch tabs
function switchTab(tab) {
    // Update tab buttons
    authElements.tabLogin.classList.toggle('active', tab === 'login');
    authElements.tabRegister.classList.toggle('active', tab === 'register');

    // Update forms
    authElements.loginForm.classList.toggle('active', tab === 'login');
    authElements.loginForm.style.display = tab === 'login' ? 'block' : 'none';
    authElements.registerForm.classList.toggle('active', tab === 'register');
    authElements.registerForm.style.display = tab === 'register' ? 'block' : 'none';

    // Clear messages
    hideMessages();
}

function hideMessages() {
    if (authElements.loginError) authElements.loginError.style.display = 'none';
    if (authElements.registerError) authElements.registerError.style.display = 'none';
    if (authElements.registerSuccess) authElements.registerSuccess.style.display = 'none';
}

// Open/Close modal
function openAuthModal() {
    if (authElements.authModal) {
        authElements.authModal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
        switchTab('login');
    }
}

function closeAuthModal() {
    if (authElements.authModal) {
        authElements.authModal.style.display = 'none';
        document.body.style.overflow = '';
        hideMessages();
        if (authElements.loginForm) authElements.loginForm.reset();
        if (authElements.registerForm) authElements.registerForm.reset();
    }
}

// Handle login
async function handleLogin(e) {
    e.preventDefault();
    hideMessages();

    const email = authElements.loginEmail.value;
    const password = authElements.loginPassword.value;

    try {
        const response = await fetch(`${API_BASE_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (response.ok && data.success) {
            localStorage.setItem('userRole', data.user.rol);
            localStorage.setItem('userName', data.user.nombre || data.user.email);
            localStorage.setItem('userId', data.user.id);

            closeAuthModal();
            checkAuth();

            if (data.user.rol === 'admin' && authElements.adminPanel) {
                setTimeout(() => {
                    authElements.adminPanel.scrollIntoView({ behavior: 'smooth' });
                }, 300);
            }
        } else {
            authElements.loginError.style.display = 'block';
        }
    } catch (error) {
        console.error('Login error:', error);
        authElements.loginError.style.display = 'block';
    }
}

// Handle register
async function handleRegister(e) {
    e.preventDefault();
    hideMessages();

    const nombre = authElements.registerNombre.value;
    const email = authElements.registerEmail.value;
    const password = authElements.registerPassword.value;
    const password2 = authElements.registerPassword2.value;

    // Validate passwords match
    if (password !== password2) {
        authElements.registerError.textContent = 'Las contraseñas no coinciden';
        authElements.registerError.style.display = 'block';
        return;
    }

    // Validate password length
    if (password.length < 6) {
        authElements.registerError.textContent = 'La contraseña debe tener al menos 6 caracteres';
        authElements.registerError.style.display = 'block';
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password, nombre })
        });

        const data = await response.json();

        if (response.ok && data.success) {
            authElements.registerSuccess.style.display = 'block';
            authElements.registerForm.reset();
            // Switch to login after 2 seconds
            setTimeout(() => {
                switchTab('login');
                authElements.loginEmail.value = email;
            }, 2000);
        } else {
            authElements.registerError.textContent = data.error || 'Error al crear la cuenta';
            authElements.registerError.style.display = 'block';
        }
    } catch (error) {
        console.error('Register error:', error);
        authElements.registerError.textContent = 'Error de conexión';
        authElements.registerError.style.display = 'block';
    }
}

// Handle logout
function handleLogout() {
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    localStorage.removeItem('userId');
    checkAuth();
}

// Auth button click handler
function handleAuthClick() {
    const userRole = localStorage.getItem('userRole');
    if (userRole) {
        handleLogout();
    } else {
        openAuthModal();
    }
}

// Populate admin form selects with paises and categorias
function populateAdminSelects() {
    if (authElements.adminPais && paises.length > 0) {
        authElements.adminPais.innerHTML = '<option value="">Seleccionar país</option>' +
            paises.map(p => `<option value="${p.id}">${p.bandera_emoji || ''} ${p.nombre}</option>`).join('');
    }

    if (authElements.adminCategoria && categorias.length > 0) {
        authElements.adminCategoria.innerHTML = '<option value="">Seleccionar categoría</option>' +
            categorias.map(c => `<option value="${c.id}">${c.icono || ''} ${c.nombre}</option>`).join('');
    }
}

// Handle admin form submit
async function handleAdminFormSubmit(e) {
    e.preventDefault();

    const formData = {
        titulo: document.getElementById('adminTitulo').value,
        descripcion: document.getElementById('adminDescripcion').value,
        pais_id: document.getElementById('adminPais').value || null,
        categoria_id: document.getElementById('adminCategoria').value || null,
        monto_minimo: document.getElementById('adminMontoMin').value || null,
        monto_maximo: document.getElementById('adminMontoMax').value || null,
        fecha_inicio: document.getElementById('adminFechaInicio').value || null,
        fecha_fin: document.getElementById('adminFechaFin').value || null,
        institucion: document.getElementById('adminInstitucion').value || null,
        url_convocatoria: document.getElementById('adminUrl').value || null,
        imagen_url: document.getElementById('adminImagen').value || null
    };

    try {
        const response = await fetch(`${API_BASE_URL}/convocatorias`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });

        if (response.ok) {
            // Show success message
            if (authElements.formSuccess) {
                authElements.formSuccess.style.display = 'block';
                if (authElements.formError) {
                    authElements.formError.style.display = 'none';
                }
            }
            // Reset form
            authElements.adminForm.reset();
            // Reload convocatorias
            loadInitialData();
            // Hide success message after 3 seconds
            setTimeout(() => {
                if (authElements.formSuccess) {
                    authElements.formSuccess.style.display = 'none';
                }
            }, 3000);
        } else {
            if (authElements.formError) {
                authElements.formError.style.display = 'block';
                if (authElements.formSuccess) {
                    authElements.formSuccess.style.display = 'none';
                }
            }
        }
    } catch (error) {
        console.error('Error creating convocatoria:', error);
        if (authElements.formError) {
            authElements.formError.style.display = 'block';
        }
    }
}

// Initialize auth event listeners
function initAuthListeners() {
    if (authElements.authBtn) {
        authElements.authBtn.addEventListener('click', handleAuthClick);
    }

    if (authElements.modalClose) {
        authElements.modalClose.addEventListener('click', closeAuthModal);
    }

    if (authElements.authModal) {
        authElements.authModal.addEventListener('click', (e) => {
            if (e.target === authElements.authModal) {
                closeAuthModal();
            }
        });
    }

    // Tab switching
    if (authElements.tabLogin) {
        authElements.tabLogin.addEventListener('click', () => switchTab('login'));
    }
    if (authElements.tabRegister) {
        authElements.tabRegister.addEventListener('click', () => switchTab('register'));
    }

    // Form submissions
    if (authElements.loginForm) {
        authElements.loginForm.addEventListener('submit', handleLogin);
    }
    if (authElements.registerForm) {
        authElements.registerForm.addEventListener('submit', handleRegister);
    }

    if (authElements.adminForm) {
        authElements.adminForm.addEventListener('submit', handleAdminFormSubmit);
    }

    // Escape key to close modal
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeAuthModal();
        }
    });
}

// Initialize auth on DOM ready
document.addEventListener('DOMContentLoaded', () => {
    initAuthListeners();
    checkAuth();
});
