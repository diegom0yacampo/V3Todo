// FUNCIÓN PARA OBTENER PELÍCULAS DESDE LA API
async function fetchMovies() {
    try {
        // Hacer petición a la API
        const response = await fetch('http://localhost:3000/api/movies');

        // Convertir respuesta a JSON
        const data = await response.json();

        // Verificar que la respuesta sea exitosa
        if (data.ok && data.movies) {
            console.log('Películas obtenidas:', data.movies.length);
            return data.movies;
        } else {
            console.error('Error en la respuesta de la API:', data);
            return [];
        }
    } catch (error) {
        console.error('Error al obtener películas:', error);
        return [];
    }
}

// INICIALIZAR AL CARGAR LA PÁGINA
document.addEventListener('DOMContentLoaded', async () => {
    console.log('Cargando películas...');

    // Obtener películas de la API
    const movies = await fetchMovies();

    // Filtrar películas excluyendo las de "Próximamente"
    const upcomingTitles = ["Tron: Ares", "Zootopia 2", "Frozen 3", "Avatar Fuego y Ceniza"];
    const availableMovies = movies.filter(movie => !upcomingTitles.includes(movie.title)).reverse();

    // Normalizar géneros: pasar todo lo que sea "Action" a "Acción"
    availableMovies.forEach(movie => {
        if (movie.genre === 'Action') movie.genre = 'Acción';
    });

    const app = document.getElementById('app');

    //CARRUSEL DE PRÓXIMAMENTE
    const upcomingData = [
        { title: "Tron: Ares", image: "https://cinescopia.com/wp-content/uploads/2025/10/Tron.jpg" },
        { title: "Frozen 3", image: "img/frozen3.png" },
        { title: "Avatar Fuego y Ceniza", image: "https://media.vandalsports.com/irandom/1200x630/7-2025/20257228522_1.jpg" }
    ];

    const carouselHTML = `
        <div class="hero-slider">
            ${upcomingData.map((item, index) => `
                <div class="carousel-slide" style="opacity: ${index === 0 ? 1 : 0}; --bg-image: url('${item.image}');">
                    <img src="${item.image}" class="hero-image" alt="${item.title}">
                    <div class="hero-title">${item.title}</div>
                    <div class="coming-soon-badge">Próximamente</div>
                </div>
            `).join('')}
        </div>
    `;

    app.innerHTML = carouselHTML;

    // Lógica del carrusel automático
    const slides = document.querySelectorAll('.carousel-slide');
    let currentSlide = 0;

    setInterval(() => {
        slides[currentSlide].style.opacity = '0';
        currentSlide = (currentSlide + 1) % slides.length;
        slides[currentSlide].style.opacity = '1';
    }, 4000);

    //BOTONES DE SELECCIÓN DE GÉNERO
    const genres = ['Todos', ...new Set(availableMovies.map(item => item.genre))];
    const genreHTML = `
        <div class="genre-buttons-container">
            ${genres.map((genre, index) => `
                <button class="genre-btn ${index === 0 ? 'active' : ''}" data-genre="${genre}">
                    ${genre}
                </button>
            `).join('')}
        </div>
    `;

    app.insertAdjacentHTML('beforeend', genreHTML);

    //SECCIÓN DE TENDENCIAS
    const trendsData = [
        availableMovies.find(c => c.title === "John Wick"),
        availableMovies.find(c => c.title === "John Wick 2: Un Nuevo dia para matar"),
        availableMovies.find(c => c.title === "John Wick 3: Parabellum"),
        availableMovies.find(c => c.title === "Dune: Parte Uno"),
        availableMovies.find(c => c.title === "Breaking Bad"),
        availableMovies.find(c => c.title === "Interstellar")
    ].filter(Boolean);

    const trendsHTML = `
        <h4 class="row-title" id="trends-title">Tendencias</h4>
        <div class="movies-grid" id="trends-row">
            ${trendsData.map(movie => `
                <div class="movie-card" data-movie-id="${movie.id}">
                    <img src="${movie.url}" 
                         alt="${movie.title}" 
                         class="movie-image"
                         onerror="this.src='https://placehold.co/200x250/333/FFF?text=Sin+Imagen'">
                </div>
            `).join('')}
        </div>
    `;

    app.insertAdjacentHTML('beforeend', trendsHTML);

    const recommendationsHTML = `
        <div class="section-header" style="display: flex; justify-content: space-between; align-items: center; margin-top: 20px; margin-bottom: 15px; padding-right: 10px;">
            <h4 class="row-title" id="recommendations-title" style="margin: 0;">Mis Recomendaciones</h4>
            <div class="sort-container">
                <select id="sort-select" class="sort-dropdown">
                    <option value="none" selected disabled>Ordenar por...</option>
                    <option value="az">Nombre (A-Z)</option>
                    <option value="za">Nombre (Z-A)</option>
                    <option value="oldest">Año (Más antiguas)</option>
                    <option value="newest">Año (Más recientes)</option>
                </select>
            </div>
        </div>
        <div class="movies-grid" id="recommendations-grid"></div>
    `;

    app.insertAdjacentHTML('beforeend', recommendationsHTML);

    console.log(`${availableMovies.length} películas renderizadas (${upcomingTitles.length} excluidas de próximamente)`);

    // Función para mostrar detalles de la película
    function showMovieDetails(movie) {
        // Verificar si la película ya está en la lista
        const isInList = myList.includes(movie.id);

        // Crear modal
        const modal = document.createElement('div');
        modal.className = 'movie-modal';
        modal.innerHTML = `
            <div class="modal-content">
                <button class="close-modal">&times;</button>
                <div class="modal-background" style="background-image: url('${movie.url}')"></div>
                <div class="modal-info">
                    <h1 class="modal-title">${movie.title}</h1>
                    <div class="modal-meta">
                        <span class="modal-type">${movie.type}</span>
                        <span class="modal-genre">${movie.genre}</span>
                        <span class="modal-year">${movie.release_year}</span>
                    </div>
                    <p class="modal-description">
                        ${movie.description}
                    </p>
                    <div class="modal-buttons">
                        <button class="play-btn">▶ VER AHORA</button>
                        <button class="add-list-btn">${isInList ? '✓ EN MI LISTA' : '+ MI LISTA'}</button>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // Botón de añadir/quitar de Mi Lista
        const addListBtn = modal.querySelector('.add-list-btn');
        addListBtn.addEventListener('click', () => {
            if (!currentUser) {
                showAuthModal();
                return;
            }

            if (myList.includes(movie.id)) {
                // Quitar de la lista
                myList = myList.filter(id => id !== movie.id);
                addListBtn.textContent = '+ MI LISTA';
                console.log(` "${movie.title}" eliminada de Mi Lista`);
            } else {
                // Añadir a la lista
                myList.push(movie.id);
                addListBtn.textContent = '✓ EN MI LISTA';
                console.log(` "${movie.title}" añadida a Mi Lista`);
            }

            // Guardar en localStorage
            localStorage.setItem('myList', JSON.stringify(myList));
        });

        // Cerrar modal
        modal.querySelector('.close-modal').addEventListener('click', () => {
            modal.remove();
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
    }

    // Agregar eventos click a todas las tarjetas iniciales
    function addMovieCardEvents() {
        document.querySelectorAll('.movie-card').forEach(card => {
            card.addEventListener('click', () => {
                const movieId = parseInt(card.dataset.movieId);
                const movie = availableMovies.find(m => m.id === movieId) ||
                    trendsData.find(m => m.id === movieId);
                if (movie) {
                    showMovieDetails(movie);
                }
            });
        });
    }

    // Aplicar eventos a las tarjetas iniciales
    addMovieCardEvents();

    // EVENTOS DE BOTONES DE GÉNERO
    document.querySelectorAll('.genre-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            // Actualizar botón activo
            document.querySelectorAll('.genre-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const genre = btn.dataset.genre;
            const recommendationsGrid = document.getElementById('recommendations-grid');
            const trendsSection = document.getElementById('trends-row');
            const trendsTitle = document.getElementById('trends-title');
            const recommendationsTitle = document.getElementById('recommendations-title');

            // Mostrar/ocultar tendencias y título de recomendaciones según el género
            if (genre === 'Todos') {
                trendsTitle.style.display = 'block';
                trendsSection.style.display = 'grid';
                recommendationsTitle.textContent = 'Mis Recomendaciones';
            } else {
                trendsTitle.style.display = 'none';
                trendsSection.style.display = 'none';
                recommendationsTitle.textContent = `Género: ${genre}`;
            }

            // Filtrar películas según el género (usando availableMovies)
            const filtered = genre === 'Todos'
                ? availableMovies
                : availableMovies.filter(movie => movie.genre === genre);

            // Actualizar grid de recomendaciones usando la función que añade eventos
            renderFilteredMovies(filtered);

            console.log(`Filtrado por género: ${genre} (${filtered.length} películas)`);
        });
    });

    // NAVEGACIÓN DEL MENÚ
    const navLinks = document.querySelectorAll('.nav-menu button');
    const carouselSection = document.querySelector('.hero-slider');
    const genreButtonsContainer = document.querySelector('.genre-buttons-container');
    const trendsTitle = document.getElementById('trends-title');
    const trendsRow = document.getElementById('trends-row');
    const recommendationsTitle = document.getElementById('recommendations-title');
    const recommendationsGrid = document.getElementById('recommendations-grid');

    // Variable para guardar "Mi Lista" (localStorage)
    let myList = JSON.parse(localStorage.getItem('myList')) || [];

    // Función para mostrar/ocultar secciones
    function showSection(section) {
        // Primero ocultar todo
        if (carouselSection) carouselSection.style.display = 'none';
        if (genreButtonsContainer) genreButtonsContainer.style.display = 'none';
        if (trendsTitle) trendsTitle.style.display = 'none';
        if (trendsRow) trendsRow.style.display = 'none';
        if (recommendationsTitle) recommendationsTitle.style.display = 'block';
        if (recommendationsGrid) recommendationsGrid.style.display = 'grid';

        // Resetear botones de género
        document.querySelectorAll('.genre-btn').forEach(b => b.classList.remove('active'));
        document.querySelector('.genre-btn').classList.add('active');

        let filteredMovies = [];

        switch (section) {
            case 'inicio':
                // Mostrar todo
                if (carouselSection) carouselSection.style.display = 'block';
                if (genreButtonsContainer) genreButtonsContainer.style.display = 'flex';
                if (trendsTitle) trendsTitle.style.display = 'block';
                if (trendsRow) trendsRow.style.display = 'grid';
                if (recommendationsTitle) recommendationsTitle.textContent = 'Mis Recomendaciones';
                filteredMovies = availableMovies;
                break;

            case 'buscar':
                // Mostrar campo de búsqueda
                recommendationsTitle.innerHTML = `
                    <input type="text" 
                           id="search-input-nav" 
                           placeholder="Buscar por título o género..." 
                           style="width: 100%; max-width: 600px; padding: 15px 20px; font-size: 1.2rem; 
                                  border: 1px solid rgba(255, 255, 255, 0.3); border-radius: 4px; 
                                  background: rgba(255, 255, 255, 0.1); color: white; 
                                  backdrop-filter: blur(10px); outline: none; margin: 20px 0;">
                `;
                filteredMovies = availableMovies;

                // Agregar evento de búsqueda
                setTimeout(() => {
                    document.getElementById('search-input-nav').addEventListener('input', (e) => {
                        const query = e.target.value.toLowerCase();
                        const results = query === ''
                            ? availableMovies
                            : availableMovies.filter(movie =>
                                movie.title.toLowerCase().includes(query) ||
                                movie.genre.toLowerCase().includes(query)
                            );
                        renderFilteredMovies(results);
                    });
                }, 100);
                break;

            case 'milista':
                recommendationsTitle.textContent = 'Mi Lista';
                filteredMovies = availableMovies.filter(movie => myList.includes(movie.id));
                if (filteredMovies.length === 0) {
                    recommendationsGrid.innerHTML = '<p class="no-results">No tienes películas en tu lista</p>';
                    return;
                }
                break;

            case 'peliculas':
                recommendationsTitle.textContent = 'Películas';
                filteredMovies = availableMovies.filter(movie => movie.type === 'Película');
                break;

            case 'series':
                recommendationsTitle.textContent = 'Series';
                filteredMovies = availableMovies.filter(movie => movie.type === 'Serie');
                break;

            case 'sagas':
                recommendationsTitle.innerHTML = `
                    <div style="display: flex; flex-direction: column; gap: 20px;">
                        <span>Sagas</span>
                        <div class="genre-buttons-container" style="margin: 0;">
                            <button class="genre-btn saga-filter-btn active" data-saga="John Wick">John Wick</button>
                            <button class="genre-btn saga-filter-btn" data-saga="Misión Imposible">Misión Imposible</button>
                            <button class="genre-btn saga-filter-btn" data-saga="Avatar">Avatar</button>
                        </div>
                    </div>
                `;

                // Función interna para filtrar por saga
                const filterBySaga = (sagaName) => {
                    return availableMovies.filter(movie => movie.title.toLowerCase().includes(sagaName.toLowerCase()));
                };

                // Mostrar John Wick por defecto
                filteredMovies = filterBySaga('John Wick');

                // Agregar eventos a los botones de saga (usando setTimeout para asegurar que el DOM está listo)
                setTimeout(() => {
                    const sagaBtns = document.querySelectorAll('.saga-filter-btn');
                    sagaBtns.forEach(btn => {
                        btn.addEventListener('click', () => {
                            sagaBtns.forEach(b => b.classList.remove('active'));
                            btn.classList.add('active');
                            const saga = btn.dataset.saga;
                            renderFilteredMovies(filterBySaga(saga));
                        });
                    });
                }, 50);
                break;
        }

        console.log(`🏠 showSection: ${section} | Películas disponibles: ${availableMovies.length}`);
        renderFilteredMovies(filteredMovies);
    }

    // Función para renderizar películas filtradas
    function renderFilteredMovies(movies) {
        const grid = document.getElementById('recommendations-grid');
        if (!grid) return;

        // Guardar las películas actuales antes de ordenar (para poder re-ordenar el mismo set)
        grid.dataset.currentMovies = JSON.stringify(movies);

        // Obtener criterio de ordenación
        const sortSelect = document.getElementById('sort-select');
        const criteria = sortSelect ? sortSelect.value : 'none';

        let moviesToShow = [...movies];

        if (criteria !== 'none') {
            switch (criteria) {
                case 'az':
                    moviesToShow.sort((a, b) => a.title.localeCompare(b.title));
                    break;
                case 'za':
                    moviesToShow.sort((a, b) => b.title.localeCompare(a.title));
                    break;
                case 'oldest':
                    moviesToShow.sort((a, b) => a.release_year - b.release_year);
                    break;
                case 'newest':
                    moviesToShow.sort((a, b) => b.release_year - a.release_year);
                    break;
            }
        }

        grid.innerHTML = moviesToShow.map(movie => `
            <div class="movie-card" data-movie-id="${movie.id}">
                <img src="${movie.url}" 
                     alt="${movie.title}" 
                     class="movie-image"
                     onerror="this.src='https://placehold.co/200x250/333/FFF?text=Sin+Imagen'">
            </div>
        `).join('');

        // Agregar evento click solo a las tarjetas del grid de recomendaciones
        grid.querySelectorAll('.movie-card').forEach(card => {
            card.addEventListener('click', () => {
                const movieId = parseInt(card.dataset.movieId);
                const movie = moviesToShow.find(m => m.id === movieId);
                if (movie) {
                    showMovieDetails(movie);
                }
            });
        });
    }

    // Evento para actualizar ordenación automáticamente
    document.addEventListener('change', (e) => {
        if (e.target && e.target.id === 'sort-select') {
            const grid = document.getElementById('recommendations-grid');
            if (grid && grid.dataset.currentMovies) {
                const movies = JSON.parse(grid.dataset.currentMovies);
                renderFilteredMovies(movies);
            }
        }
    });

    // Agregar eventos a los enlaces del menú
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const section = link.dataset.section;

            // Restringir acceso a Mi Lista si no hay usuario
            if (section === 'milista' && !currentUser) {
                showAuthModal();
                return;
            }

            // Actualizar clase activa
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            showSection(section);
        });
    });

    // Marcar "Inicio" como activo por defecto y cargar sección
    const navInicio = document.getElementById('nav-inicio');
    navInicio.classList.add('active');
    showSection('inicio');

    // AUTENTICACIÓN Y MODAL DE LOGIN
    // Estado del usuario
    let currentUser = JSON.parse(localStorage.getItem('currentUser'));
    const userProfileContainer = document.querySelector('.user-profile');

    function updateAuthUI() {
        if (currentUser) {
            // Usar username si existe, sino el email
            const displayName = currentUser.username || currentUser.email.split('@')[0];

            userProfileContainer.innerHTML = `
                <div style="display: flex; align-items: center; gap: 15px;">
                    <span style="font-size: 14px; font-weight: bold; letter-spacing: 1px;">HOLA, ${displayName.toUpperCase()}</span>
                    <button id="logout-btn" class="sign-up-link" style="padding: 10px 20px; font-size: 12px; margin: 0; width: auto; background: rgba(255,0,0,0.2); border-color: rgba(255,0,0,0.5);">CERRAR SESIÓN</button>
                </div>
            `;

            document.getElementById('logout-btn').addEventListener('click', () => {
                localStorage.removeItem('currentUser');
                currentUser = null;
                updateAuthUI();
                window.location.reload();
            });
        } else {
            userProfileContainer.innerHTML = `
                <a href="#" class="sign-up-link" id="login-btn"
                    style="padding: 10px 20px; font-size: 14px; margin: 0; width: auto; display: inline-block; text-decoration: none;">INICIAR SESIÓN</a>
            `;

            document.getElementById('login-btn').addEventListener('click', (e) => {
                e.preventDefault();
                showAuthModal();
            });
        }
    }

    function showAuthModal(isRegister = false) {
        const modal = document.createElement('div');
        modal.className = 'movie-modal auth-modal';
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 400px; padding: 40px; text-align: center;">
                <button class="close-modal">&times;</button>
                <img src="../backend/data/vetodo_logo.png" alt="Logo" style="width: 100px; margin-bottom: 20px;">
                <h2 style="margin-bottom: 20px; font-size: 24px;">${isRegister ? 'Crear Cuenta' : 'Iniciar Sesión'}</h2>
                
                <form id="auth-form" style="display: flex; flex-direction: column; gap: 15px;">
                    ${isRegister ? `
                    <input type="text" id="username" placeholder="Nombre de usuario" required 
                           style="padding: 12px; border-radius: 4px; border: 1px solid #ccc; background: rgba(255,255,255,0.1); color: white;">
                    ` : ''}
                    <input type="email" id="email" placeholder="Correo electrónico" required 
                           style="padding: 12px; border-radius: 4px; border: 1px solid #ccc; background: rgba(255,255,255,0.1); color: white;">
                    <input type="password" id="password" placeholder="Contraseña" required 
                           style="padding: 12px; border-radius: 4px; border: 1px solid #ccc; background: rgba(255,255,255,0.1); color: white;">
                    
                    <button type="submit" class="sign-up-link" style="margin-top: 10px; background: #0063e5; border-color: transparent;">
                        ${isRegister ? 'REGISTRARSE' : 'CONTINUAR'}
                    </button>
                </form>
                
                <p style="margin-top: 20px; font-size: 14px; color: #ccc;">
                    ${isRegister ? '¿Ya tienes cuenta?' : '¿No tienes cuenta?'}
                    <a href="#" id="switch-auth-mode" style="color: white; font-weight: bold; text-decoration: none;">
                        ${isRegister ? 'Inicia sesión' : 'Regístrate ahora'}
                    </a>
                </p>
                <div id="auth-error" style="color: #ff4d4d; margin-top: 10px; font-size: 14px; display: none;"></div>
            </div>
        `;

        document.body.appendChild(modal);

        // Cerrar modal
        modal.querySelector('.close-modal').addEventListener('click', () => modal.remove());
        modal.addEventListener('click', (e) => {
            if (e.target === modal) modal.remove();
        });

        // Cambiar entre Login y Registro
        document.getElementById('switch-auth-mode').addEventListener('click', (e) => {
            e.preventDefault();
            modal.remove();
            showAuthModal(!isRegister);
        });

        // Manejar envío del formulario
        document.getElementById('auth-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const usernameInput = document.getElementById('username');
            const username = usernameInput ? usernameInput.value : null;

            const errorDiv = document.getElementById('auth-error');
            const endpoint = isRegister ? 'http://localhost:3000/api/register' : 'http://localhost:3000/api/login';

            try {
                const response = await fetch(endpoint, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password, username })
                });

                const data = await response.json();

                if (data.ok) {
                    if (isRegister) {
                        modal.remove();
                        showAuthModal(false);
                    } else {
                        currentUser = data.user;
                        localStorage.setItem('currentUser', JSON.stringify(currentUser));
                        updateAuthUI();
                        modal.remove();
                    }
                } else {
                    errorDiv.textContent = data.error;
                    errorDiv.style.display = 'block';
                }
            } catch (error) {
                console.error('Error:', error);
                errorDiv.textContent = "Error de conexión";
                errorDiv.style.display = 'block';
            }
        });
    }

    updateAuthUI();
});

