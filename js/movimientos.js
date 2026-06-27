/* ============================================================
 * movimientos.js
 * ------------------------------------------------------------
 * Lógica de la vista Gestión de Movimientos:
 *  - Carga productos en el selector del formulario.
 *  - Registra entradas/salidas (con validación).
 *  - Muestra y filtra el historial de movimientos.
 * ============================================================ */

(() => {
  "use strict";

  App.initLayout({ active: "movimientos.html", title: "Gestión de Movimientos" });

  /* Estado local */
  let movimientos = [];
  let textoBusqueda = "";

  /* Referencias del DOM */
  const form = document.getElementById("movimientoForm");
  const selectProducto = document.getElementById("producto");
  const inputCantidad = document.getElementById("cantidad");
  const tbody = document.getElementById("movimientosBody");
  const searchMov = document.getElementById("searchMov");

  /* Iconos estáticos */
  document.getElementById("iconEntrada").innerHTML = UI.icons.arrowDown;
  document.getElementById("iconSalida").innerHTML = UI.icons.arrowUp;
  UI.qs(".card__header .search").insertAdjacentHTML(
    "afterbegin",
    UI.icons.search
  );

  /* ----------------------------------------------------------
   * Poblar selector de productos
   * -------------------------------------------------------- */
  async function cargarProductos() {
    const productos = await API.getProductos();
    selectProducto.innerHTML =
      '<option value="">Selecciona un producto</option>' +
      productos
        .map(
          (p) =>
            `<option value="${p.id}">${UI.escapeHtml(p.nombre)} (stock: ${
              p.stock
            })</option>`
        )
        .join("");
  }

  /* ----------------------------------------------------------
   * Render del historial
   * -------------------------------------------------------- */
  function aplicarFiltro() {
    const texto = textoBusqueda.toLowerCase();
    return movimientos.filter(
      (m) => !texto || m.producto.toLowerCase().includes(texto)
    );
  }

  function render() {
    const lista = aplicarFiltro();

    if (!lista.length) {
      tbody.innerHTML = `<tr><td colspan="5" class="table__empty">Sin movimientos registrados</td></tr>`;
      return;
    }

    tbody.innerHTML = lista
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
            <td class="hide-sm text-muted">${UI.escapeHtml(m.usuario)}</td>
            <td class="hide-sm text-muted">${UI.formatDate(m.fecha)}</td>
          </tr>`;
      })
      .join("");
  }

  /* ----------------------------------------------------------
   * Validación + registro
   * -------------------------------------------------------- */
  function validar() {
    let ok = true;
    UI.qsa(".form-group", form).forEach((g) =>
      g.classList.remove("has-error")
    );

    if (!selectProducto.value) {
      selectProducto.closest(".form-group").classList.add("has-error");
      ok = false;
    }
    if (inputCantidad.value === "" || Number(inputCantidad.value) < 1) {
      inputCantidad.closest(".form-group").classList.add("has-error");
      ok = false;
    }
    return ok;
  }

  async function registrar(e) {
    e.preventDefault();
    if (!validar()) {
      Alerts.warning("Datos incompletos", "Revisa los campos marcados.");
      return;
    }

    const tipo = form.querySelector('input[name="tipo"]:checked').value;
    const data = {
      productoId: selectProducto.value,
      tipo,
      cantidad: Number(inputCantidad.value),
    };

    try {
      Modal.showLoader();
      await API.createMovimiento(data);
      Alerts.show(
        tipo,
        `${tipo === "entrada" ? "Entrada" : "Salida"} registrada`,
        `${tipo === "entrada" ? "Entrada" : "Salida"} de ${data.cantidad} unidades.`
      );
      form.reset();
      await Promise.all([cargarHistorial(), cargarProductos()]);
    } catch (err) {
      console.log("[v0] Error al registrar movimiento:", err.message);
      Alerts.error("Error", "No se pudo registrar el movimiento.");
    } finally {
      Modal.hideLoader();
    }
  }

  /* ----------------------------------------------------------
   * Carga del historial
   * -------------------------------------------------------- */
  async function cargarHistorial() {
    movimientos = await API.getMovimientos();
    render();
  }

  /* ----------------------------------------------------------
   * Eventos
   * -------------------------------------------------------- */
  form.addEventListener("submit", registrar);
  searchMov.addEventListener(
    "input",
    UI.debounce((e) => {
      textoBusqueda = e.target.value;
      render();
    }, 200)
  );

  /* Inicio */
  (async function init() {
    try {
      Modal.showLoader();
      await Promise.all([cargarProductos(), cargarHistorial()]);
    } catch (err) {
      console.log("[v0] Error inicializando movimientos:", err.message);
      Alerts.error("Error", "No se pudieron cargar los datos.");
    } finally {
      Modal.hideLoader();
    }
  })();
})();
