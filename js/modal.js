/* ============================================================
 * modal.js
 * ------------------------------------------------------------
 * Control genérico de modales + diálogo de confirmación.
 *
 *  - Modal.open(id) / Modal.close(id): controla un modal por id.
 *  - Modal.bind(id): conecta cierres (backdrop, botón X, Escape).
 *  - Modal.confirm({...}): diálogo de confirmación reutilizable
 *    (por ejemplo, para eliminar registros). Devuelve una Promesa
 *    que resuelve `true` si el usuario confirma, `false` si cancela.
 * ============================================================ */

const Modal = (() => {
  let loaderEl = null;

  /** Abre un modal por su id. */
  function open(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add("is-open");
    document.body.style.overflow = "hidden";
  }

  /** Cierra un modal por su id. */
  function close(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove("is-open");
    document.body.style.overflow = "";
  }

  /**
   * Conecta los disparadores de cierre de un modal:
   * clic en backdrop, botón [data-close] y tecla Escape.
   */
  function bind(id) {
    const el = document.getElementById(id);
    if (!el) return;

    el.addEventListener("click", (e) => {
      if (
        e.target.classList.contains("modal__backdrop") ||
        e.target.closest("[data-close]")
      ) {
        close(id);
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && el.classList.contains("is-open")) close(id);
    });
  }

  /* ----------------------------------------------------------
   * DIÁLOGO DE CONFIRMACIÓN (eliminar, etc.)
   * -------------------------------------------------------- */

  /**
   * Muestra un diálogo de confirmación.
   * @param {Object} opts
   * @param {string} opts.title
   * @param {string} opts.message
   * @param {string} [opts.confirmText="Eliminar"]
   * @param {string} [opts.cancelText="Cancelar"]
   * @returns {Promise<boolean>}
   */
  function confirm({
    title = "¿Estás seguro?",
    message = "Esta acción no se puede deshacer.",
    confirmText = "Eliminar",
    cancelText = "Cancelar",
  } = {}) {
    return new Promise((resolve) => {
      const overlay = document.createElement("div");
      overlay.className = "modal is-open";
      overlay.innerHTML = `
        <div class="modal__backdrop"></div>
        <div class="modal__dialog" style="max-width:420px" role="alertdialog" aria-modal="true">
          <div class="modal__body">
            <div class="confirm__icon">${UI.icons.alert}</div>
            <div class="confirm__text">
              <h3>${UI.escapeHtml(title)}</h3>
              <p>${UI.escapeHtml(message)}</p>
            </div>
          </div>
          <div class="modal__footer">
            <button class="btn btn--ghost" data-action="cancel">${UI.escapeHtml(
              cancelText
            )}</button>
            <button class="btn btn--danger" data-action="confirm">${UI.escapeHtml(
              confirmText
            )}</button>
          </div>
        </div>
      `;

      document.body.appendChild(overlay);
      document.body.style.overflow = "hidden";

      const cleanup = (result) => {
        overlay.classList.remove("is-open");
        document.body.style.overflow = "";
        setTimeout(() => overlay.remove(), 200);
        resolve(result);
      };

      overlay.addEventListener("click", (e) => {
        if (e.target.classList.contains("modal__backdrop")) cleanup(false);
        if (e.target.closest('[data-action="cancel"]')) cleanup(false);
        if (e.target.closest('[data-action="confirm"]')) cleanup(true);
      });

      document.addEventListener("keydown", function onEsc(e) {
        if (e.key === "Escape") {
          document.removeEventListener("keydown", onEsc);
          cleanup(false);
        }
      });
    });
  }

  /* ----------------------------------------------------------
   * LOADER GLOBAL
   * -------------------------------------------------------- */

  function showLoader() {
    if (!loaderEl) {
      loaderEl = document.createElement("div");
      loaderEl.className = "loader";
      loaderEl.innerHTML = '<div class="loader__spinner"></div>';
      document.body.appendChild(loaderEl);
    }
    requestAnimationFrame(() => loaderEl.classList.add("is-visible"));
  }

  function hideLoader() {
    if (loaderEl) loaderEl.classList.remove("is-visible");
  }

  return { open, close, bind, confirm, showLoader, hideLoader };
})();
