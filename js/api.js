const API = (() => {
  const BASE_URL = "https://backend-stockflow-o28j.onrender.com/api";

  async function request(path, options = {}) {
    const res = await fetch(`${BASE_URL}${path}`, {
      headers: { "Accept": "application/json" },
      ...options,
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.error || `Error ${res.status}`);
    }
    return res.json();
  }

  function getProductos() {
    return request("/productos");
  }

  function getProducto(id) {
    return request(`/productos/${id}`);
  }

  function createProducto(data) {
    const body = data instanceof FormData ? data : JSON.stringify(data);
    const headers = data instanceof FormData ? {} : { "Content-Type": "application/json" };
    return request("/productos", {
      method: "POST",
      headers,
      body,
    });
  }

  function updateProducto(id, data) {
    const body = data instanceof FormData ? data : JSON.stringify(data);
    const headers = data instanceof FormData ? {} : { "Content-Type": "application/json" };
    return request(`/productos/${id}`, {
      method: "PUT",
      headers,
      body,
    });
  }

  function deleteProducto(id) {
    return request(`/productos/${id}`, { method: "DELETE" });
  }

  function getMovimientos() {
    return request("/movimientos");
  }

  function createMovimiento(data) {
    return request("/movimientos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
  }

  function getStats() {
    return request("/stats");
  }

  return {
    BASE_URL,
    getProductos,
    getProducto,
    createProducto,
    updateProducto,
    deleteProducto,
    getMovimientos,
    createMovimiento,
    getStats,
  };
})();
