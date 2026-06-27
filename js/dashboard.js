/* ============================================================
 * dashboard.js
 * ------------------------------------------------------------
 * Lógica de la vista Dashboard:
 *  - Carga estadísticas (API.getStats).
 *  - Renderiza tarjetas resumen.
 *  - Muestra los últimos movimientos y el stock por producto.
 * ============================================================ */

(() => {
  "use strict";

  /* Inicializa el layout compartido (sidebar + navbar). */
  App.initLayout({ active: "dashboard.html", title: "Panel de control" });

  const statsGrid = document.getElementById("statsGrid");
  const recentMovs = document.getElementById("recentMovs");
  const stockList = document.getElementById("stockList");

  /* ----------------------------------------------------------
   * Render: tarjetas de estadísticas
   * -------------------------------------------------------- */
  function renderStats(stats) {
    const cards = [
      {
        label: "Total productos",
        value: stats.totalProductos,
        icon: "box",
        variant: "primary",
      },
      {
        label: "Stock disponible",
        value: stats.stockTotal,
        icon: "layers",
        variant: "success",
      },
      {
        label: "Entradas",
        value: stats.entradas,
        icon: "arrowDown",
        variant: "warning",
      },
      {
        label: "Salidas",
        value: stats.salidas,
        icon: "arrowUp",
        variant: "danger",
      },
    ];

    statsGrid.innerHTML = cards
      .map(
        (c) => `
        <article class="stat-card">
          <div class="stat-card__top">
            <div class="stat-card__icon stat-card__icon--${c.variant}">
              ${UI.icons[c.icon]}
            </div>
          </div>
          <div>
            <div class="stat-card__value">${c.value.toLocaleString("es-ES")}</div>
            <div class="stat-card__label">${c.label}</div>
          </div>
        </article>`
      )
      .join("");
  }

  /* ----------------------------------------------------------
   * Render: últimos movimientos
   * -------------------------------------------------------- */
  function renderRecent(movimientos) {
    if (!movimientos.length) {
      recentMovs.innerHTML = `<tr><td colspan="4" class="table__empty">Sin movimientos registrados</td></tr>`;
      return;
    }

    recentMovs.innerHTML = movimientos
      .slice(0, 5)
      .map((m) => {
        const esEntrada = m.tipo === "entrada";
        return `
          <tr>
            <td><strong>${UI.escapeHtml(m.producto)}</strong></td>
            <td>
              <span class="mov-type mov-type--${m.tipo}">
                ${esEntrada ? UI.icons.arrowDown : UI.icons.arrowUp}
                ${esEntrada ? "Entrada" : "Salida"}
              </span>
            </td>
            <td>
              <span class="mov-qty mov-qty--${m.tipo}">
                ${esEntrada ? "+" : "-"}${m.cantidad}
              </span>
            </td>
            <td class="hide-sm text-muted">${UI.formatDate(m.fecha)}</td>
          </tr>`;
      })
      .join("");
  }

  /* ----------------------------------------------------------
   * Render: stock por producto (barras)
   * -------------------------------------------------------- */
  function stockLevel(stock) {
    if (stock <= 5) return "low";
    if (stock <= 15) return "mid";
    return "ok";
  }

  function renderStock(productos) {
    const maxStock = Math.max(...productos.map((p) => p.stock), 1);

    stockList.innerHTML = productos
      .slice(0, 5)
      .map((p) => {
        const pct = Math.max(6, Math.round((p.stock / maxStock) * 100));
        const level = stockLevel(p.stock);
        return `
          <div class="summary-item">
            <img class="summary-item__thumb" src="${p.imagen}" alt="${UI.escapeHtml(
          p.nombre
        )}" />
            <div class="summary-item__info">
              <strong>${UI.escapeHtml(p.nombre)}</strong>
              <span>${p.stock} unidades en stock</span>
              <div class="stock-bar">
                <div class="stock-bar__fill stock-bar__fill--${level}" style="width:${pct}%"></div>
              </div>
            </div>
          </div>`;
      })
      .join("");
  }

  /* ----------------------------------------------------------
   * Carga inicial de datos
   * -------------------------------------------------------- */
  async function init() {
    try {
      Modal.showLoader();
      const [stats, movimientos, productos] = await Promise.all([
        API.getStats(),
        API.getMovimientos(),
        API.getProductos(),
      ]);
      renderStats(stats);
      renderRecent(movimientos);
      renderStock(productos);
    } catch (err) {
      console.log("[v0] Error cargando dashboard:", err.message);
      Alerts.error("Error", "No se pudieron cargar los datos del dashboard");
    } finally {
      Modal.hideLoader();
    }
  }

  init();
})();
