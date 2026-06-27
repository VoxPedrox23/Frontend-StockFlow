/* ============================================================
 * alerts.js
 * ------------------------------------------------------------
 * Sistema de notificaciones tipo "toast".
 * Uso:
 *   Alerts.success("Producto creado", "Se guardó correctamente");
 *   Alerts.error("Error", "No se pudo eliminar");
 *   Alerts.warning(...), Alerts.info(...)
 * ============================================================ */

const Alerts = (() => {
  let container = null;

  /** Garantiza que exista el contenedor de alertas en el DOM. */
  function ensureContainer() {
    if (container) return container;
    container = document.createElement("div");
    container.className = "alerts";
    container.setAttribute("role", "region");
    container.setAttribute("aria-live", "polite");
    container.setAttribute("aria-label", "Notificaciones");
    document.body.appendChild(container);
    return container;
  }

  const iconByType = {
    success: UI.icons.check,
    error: UI.icons.alert,
    warning: UI.icons.alert,
    info: UI.icons.info,
    create: UI.icons.plus,
    update: UI.icons.edit,
    delete: UI.icons.trash,
    entrada: UI.icons.arrowDown,
    salida: UI.icons.arrowUp,
  };

  /**
   * Muestra una alerta.
   * @param {('success'|'error'|'warning'|'info')} type
   * @param {string} title
   * @param {string} [message]
   * @param {number} [duration=4000] - ms antes de auto-cerrar
   */
  function show(type, title, message = "", duration = 4000) {
    const root = ensureContainer();

    const el = document.createElement("div");
    el.className = `alert alert--${type}`;
    el.setAttribute("role", "alert");
    el.innerHTML = `
      <span class="alert__icon">${iconByType[type] || UI.icons.info}</span>
      <div class="alert__content">
        <p class="alert__title">${UI.escapeHtml(title)}</p>
        ${message ? `<p class="alert__msg">${UI.escapeHtml(message)}</p>` : ""}
      </div>
      <button class="alert__close" aria-label="Cerrar notificación">
        ${UI.icons.close}
      </button>
    `;

    const close = () => dismiss(el);
    el.querySelector(".alert__close").addEventListener("click", close);

    root.appendChild(el);

    if (duration > 0) {
      setTimeout(close, duration);
    }
    return el;
  }

  /** Cierra una alerta con animación de salida. */
  function dismiss(el) {
    if (!el || el.classList.contains("is-hiding")) return;
    el.classList.add("is-hiding");
    el.addEventListener("animationend", () => el.remove(), { once: true });
  }

  return {
    show,
    success: (t, m, d) => show("success", t, m, d),
    error: (t, m, d) => show("error", t, m, d),
    warning: (t, m, d) => show("warning", t, m, d),
    info: (t, m, d) => show("info", t, m, d),
  };
})();
