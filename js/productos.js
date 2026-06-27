/* ============================================================
 * productos.js
 * ------------------------------------------------------------
 * Lógica de la vista Gestión de Productos:
 *  - Carga y renderiza la tabla de productos.
 *  - Buscador + filtro por estado.
 *  - Modal para crear / editar productos (con validación).
 *  - Eliminación con diálogo de confirmación.
 * ============================================================ */

(() => {
  "use strict";

  App.initLayout({ active: "productos.html", title: "Gestión de Productos" });

  /* Estado local de la vista */
  let productos = [];
  let filtro = { texto: "", estado: "" };

  /* Referencias del DOM */
  const tbody = document.getElementById("productosBody");
  const searchInput = document.getElementById("searchInput");
  const estadoFilter = document.getElementById("estadoFilter");
  const btnNuevo = document.getElementById("btnNuevo");

  const form = document.getElementById("productoForm");
  const inputId = document.getElementById("productoId");
  const inputNombre = document.getElementById("nombre");
  const inputDesc = document.getElementById("descripcion");
  const inputPrecio = document.getElementById("precio");
  const inputStock = document.getElementById("stock");
  const inputImagen = document.getElementById("imagen");
  const imagePreview = document.getElementById("imagePreview");
  const imagePlaceholder = document.getElementById("imagePlaceholder");
  const modalTitle = document.getElementById("modalTitle");

  /* Inyección de iconos estáticos */
  document.getElementById("btnNuevoIcon").innerHTML = UI.icons.plus;
  document.getElementById("modalCloseIcon").innerHTML = UI.icons.close;
  document.getElementById("imageIcon").innerHTML = UI.icons.image;
  UI.qs(".search").insertAdjacentHTML("afterbegin", UI.icons.search);

  /* ----------------------------------------------------------
   * Render de la tabla (con filtros aplicados)
   * -------------------------------------------------------- */
  function stockMeta(stock) {
    if (stock <= 5) return { dot: "low", label: "Bajo" };
    if (stock <= 15) return { dot: "mid", label: "Medio" };
    return { dot: "ok", label: "Alto" };
  }

  function aplicarFiltros() {
    const texto = filtro.texto.toLowerCase();
    return productos.filter((p) => {
      const coincideTexto =
        !texto ||
        p.nombre.toLowerCase().includes(texto) ||
        p.descripcion.toLowerCase().includes(texto);
      const coincideEstado = !filtro.estado || p.estado === filtro.estado;
      return coincideTexto && coincideEstado;
    });
  }

  function render() {
    const lista = aplicarFiltros();

    if (!lista.length) {
      tbody.innerHTML = `<tr><td colspan="6" class="table__empty">No se encontraron productos</td></tr>`;
      return;
    }

    tbody.innerHTML = lista
      .map((p) => {
        const sm = stockMeta(p.stock);
        const estadoBadge =
          p.estado === "activo"
            ? '<span class="badge badge--success">Activo</span>'
            : '<span class="badge badge--neutral">Inactivo</span>';

        return `
          <tr>
            <td>
              <div class="table__product">
                <img class="table__thumb" src="${p.imagen}" alt="${UI.escapeHtml(
          p.nombre
        )}" />
                <div class="table__name">
                  <strong>${UI.escapeHtml(p.nombre)}</strong>
                  <span>ID #${p.id}</span>
                </div>
              </div>
            </td>
            <td class="hide-sm text-muted">${UI.escapeHtml(p.descripcion)}</td>
            <td class="price">${UI.formatCurrency(p.precio)}</td>
            <td>
              <span class="stock-cell">
                <span class="stock-dot stock-dot--${sm.dot}"></span>
                ${p.stock}
              </span>
            </td>
            <td>${estadoBadge}</td>
            <td>
              <div class="table__actions">
                <button class="icon-action icon-action--edit" data-edit="${p.id}" aria-label="Editar ${UI.escapeHtml(
          p.nombre
        )}">${UI.icons.edit}</button>
                <button class="icon-action icon-action--delete" data-delete="${p.id}" aria-label="Eliminar ${UI.escapeHtml(
          p.nombre
        )}">${UI.icons.trash}</button>
              </div>
            </td>
          </tr>`;
      })
      .join("");
  }

  /* ----------------------------------------------------------
   * Modal: abrir en modo crear / editar
   * -------------------------------------------------------- */
  function limpiarErrores() {
    UI.qsa(".form-group", form).forEach((g) =>
      g.classList.remove("has-error")
    );
  }

  function abrirCrear() {
    form.reset();
    limpiarErrores();
    inputId.value = "";
    modalTitle.textContent = "Nuevo Producto";
    actualizarPreview("");
    Modal.open("productoModal");
    inputNombre.focus();
  }

  function abrirEditar(producto) {
    form.reset();
    limpiarErrores();
    inputId.value = producto.id;
    inputNombre.value = producto.nombre;
    inputDesc.value = producto.descripcion;
    inputPrecio.value = producto.precio;
    inputStock.value = producto.stock;
    modalTitle.textContent = "Editar Producto";
    actualizarPreview(producto.imagen);
    Modal.open("productoModal");
    inputNombre.focus();
  }

  /* Vista previa de imagen dentro del modal */
  function actualizarPreview(url) {
    if (url) {
      imagePreview.innerHTML = `<img src="${url}" alt="Vista previa" onerror="this.parentElement.innerHTML='<div class=&quot;image-preview__placeholder&quot;>Imagen no disponible</div>'" />`;
    } else {
      imagePreview.innerHTML = `
        <div class="image-preview__placeholder">
          ${UI.icons.image}
          <span>Vista previa de la imagen</span>
        </div>`;
    }
  }

  /* ----------------------------------------------------------
   * Validación del formulario
   * -------------------------------------------------------- */
  function validar() {
    let ok = true;
    limpiarErrores();

    const marcarError = (input) => {
      input.closest(".form-group").classList.add("has-error");
      ok = false;
    };

    if (!inputNombre.value.trim()) marcarError(inputNombre);
    if (!inputDesc.value.trim()) marcarError(inputDesc);
    if (inputPrecio.value === "" || Number(inputPrecio.value) < 0)
      marcarError(inputPrecio);
    if (inputStock.value === "" || Number(inputStock.value) < 0)
      marcarError(inputStock);

    return ok;
  }

  /* ----------------------------------------------------------
   * Guardar (crear o actualizar)
   * -------------------------------------------------------- */
  async function guardar(e) {
    e.preventDefault();
    if (!validar()) {
      Alerts.warning("Datos incompletos", "Revisa los campos marcados.");
      return;
    }

    const data = new FormData();
    data.set("nombre", inputNombre.value.trim());
    data.set("descripcion", inputDesc.value.trim());
    data.set("precio", inputPrecio.value);
    data.set("stock", inputStock.value);
    if (inputImagen.files[0]) {
      data.set("imagen", inputImagen.files[0]);
    }

    try {
      Modal.showLoader();
      if (inputId.value) {
        await API.updateProducto(inputId.value, data);
        Alerts.show("update", "Producto actualizado", `${inputNombre.value.trim()} se guardó.`);
      } else {
        await API.createProducto(data);
        Alerts.show("create", "Producto creado", `${inputNombre.value.trim()} se añadió al catálogo.`);
      }
      Modal.close("productoModal");
      await cargar();
    } catch (err) {
      console.log("[v0] Error al guardar producto:", err.message);
      Alerts.error("Error", "No se pudo guardar el producto.");
    } finally {
      Modal.hideLoader();
    }
  }

  /* ----------------------------------------------------------
   * Eliminar (con confirmación)
   * -------------------------------------------------------- */
  async function eliminar(producto) {
    const confirmado = await Modal.confirm({
      title: "Eliminar producto",
      message: `¿Seguro que deseas eliminar "${producto.nombre}"? Esta acción no se puede deshacer.`,
      confirmText: "Sí, eliminar",
    });
    if (!confirmado) return;

    try {
      Modal.showLoader();
      await API.deleteProducto(producto.id);
      Alerts.show("delete", "Producto eliminado", `${producto.nombre} fue eliminado.`);
      await cargar();
    } catch (err) {
      console.log("[v0] Error al eliminar:", err.message);
      Alerts.error("Error", "No se pudo eliminar el producto.");
    } finally {
      Modal.hideLoader();
    }
  }

  /* ----------------------------------------------------------
   * Carga de datos
   * -------------------------------------------------------- */
  async function cargar() {
    try {
      productos = await API.getProductos();
      render();
    } catch (err) {
      console.log("[v0] Error cargando productos:", err.message);
      Alerts.error("Error", "No se pudieron cargar los productos.");
    }
  }

  /* ----------------------------------------------------------
   * Eventos
   * -------------------------------------------------------- */
  btnNuevo.addEventListener("click", abrirCrear);
  form.addEventListener("submit", guardar);
  Modal.bind("productoModal");

  function cargarPreview(file) {
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => actualizarPreview(ev.target.result);
      reader.readAsDataURL(file);
    }
  }

  imagePreview.addEventListener("click", () => inputImagen.click());

  imagePreview.addEventListener("dragover", (e) => {
    e.preventDefault();
    imagePreview.classList.add("is-dragover");
  });

  imagePreview.addEventListener("dragleave", () => {
    imagePreview.classList.remove("is-dragover");
  });

  imagePreview.addEventListener("drop", (e) => {
    e.preventDefault();
    imagePreview.classList.remove("is-dragover");
    const file = e.dataTransfer.files[0];
    if (file) {
      inputImagen.files = e.dataTransfer.files;
      cargarPreview(file);
    }
  });

  inputImagen.addEventListener("change", (e) => {
    cargarPreview(e.target.files[0]);
  });

  searchInput.addEventListener(
    "input",
    UI.debounce((e) => {
      filtro.texto = e.target.value;
      render();
    }, 200)
  );

  estadoFilter.addEventListener("change", (e) => {
    filtro.estado = e.target.value;
    render();
  });

  /* Delegación de eventos para acciones de la tabla */
  tbody.addEventListener("click", (e) => {
    const editBtn = e.target.closest("[data-edit]");
    const delBtn = e.target.closest("[data-delete]");
    if (editBtn) {
      const producto = productos.find(
        (p) => p.id === Number(editBtn.dataset.edit)
      );
      if (producto) abrirEditar(producto);
    }
    if (delBtn) {
      const producto = productos.find(
        (p) => p.id === Number(delBtn.dataset.delete)
      );
      if (producto) eliminar(producto);
    }
  });

  /* Inicio */
  (async function init() {
    Modal.showLoader();
    await cargar();
    Modal.hideLoader();
  })();
})();
