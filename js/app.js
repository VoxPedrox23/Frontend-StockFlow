/* ============================================================
 * app.js
 * ------------------------------------------------------------
 * Inicialización común a todas las vistas:
 *  - Inyecta el Sidebar y la Navbar reutilizables.
 *  - Marca el enlace activo según la página actual.
 *  - Gestiona la apertura/cierre del sidebar en móvil.
 *
 * Cada página llama a `App.initLayout({ active, title })`
 * antes de ejecutar su lógica específica.
 * ============================================================ */

const App = (() => {
  /**
   * Inserta los componentes de layout (sidebar + navbar).
   * @param {Object} opts
   * @param {string} opts.active - archivo de la página activa
   * @param {string} opts.title  - título mostrado en la navbar
   */
  function initLayout({ active, title }) {
    const sidebarMount = document.getElementById("sidebar-mount");
    const navbarMount = document.getElementById("navbar-mount");

    if (sidebarMount) sidebarMount.innerHTML = UI.renderSidebar(active);
    if (navbarMount) navbarMount.innerHTML = UI.renderNavbar(title);

    setupMobileSidebar();
  }

  /** Activa el botón hamburguesa y el overlay en pantallas pequeñas. */
  function setupMobileSidebar() {
    const toggle = document.getElementById("navToggle");
    const sidebar = document.getElementById("sidebar");
    const overlay = document.getElementById("sidebarOverlay");
    if (!toggle || !sidebar || !overlay) return;

    const openSidebar = () => {
      sidebar.classList.add("is-open");
      overlay.classList.add("is-visible");
    };
    const closeSidebar = () => {
      sidebar.classList.remove("is-open");
      overlay.classList.remove("is-visible");
    };

    toggle.addEventListener("click", openSidebar);
    overlay.addEventListener("click", closeSidebar);

    /* Cerrar al hacer clic en un enlace (UX móvil). */
    UI.qsa(".sidebar__link", sidebar).forEach((link) =>
      link.addEventListener("click", closeSidebar)
    );
  }

  return { initLayout };
})();
