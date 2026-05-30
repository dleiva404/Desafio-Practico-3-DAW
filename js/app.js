/**
 * ****************************************
 * NEXUS SHOP - Tienda de Electrónica
 ******************************************
 */

// *** Creo el módulo principal de AngularJS ***
var app = angular.module("tiendaApp", []);

// El controlador es el "cerebro" de la aplicación
// Recibe $http para poder hacer peticiones a la API
app.controller("TiendaController", [
  "$http",
  function ($http) {
    var vm = this;

    // *** VARIABLES ***

    vm.productos = [];
    vm.productosFiltrados = [];
    vm.categoriaSeleccionada = "";
    vm.categorias = [];
    vm.busquedaProducto = "";
    vm.carrito = [];
    vm.totalCarrito = 0;
    vm.productoSeleccionado = null;
    vm.cantidad = 1;

    // Variables modales de mensajes
    vm.mensajeTitulo = "";
    vm.mensajeTexto = "";
    vm.mensajeTipo = ""; // 'success' o 'danger'

    // *** FUNCIONES AUXILIARES ***

    /**
     * Muestra un modal con un mensaje
     * @param {string} titulo - El título del mensaje
     * @param {string} texto - El contenido del mensaje
     * @param {string} tipo - 'success' (verde) o 'danger' (rojo)
     */
    function mostrarMensaje(titulo, texto, tipo) {
      vm.mensajeTitulo = titulo;
      vm.mensajeTexto = texto;
      vm.mensajeTipo = tipo;
      $("#mensajeModal").modal("show");
    }

    /**
     * Calcula el total del carrito sumando los precios por la cantidad de cadaproducto y actualiza el total del carrito
     */
    function actualizarTotalCarrito() {
      var total = 0;
      for (var i = 0; i < vm.carrito.length; i++) {
        total += vm.carrito[i].producto.price * vm.carrito[i].cantidad;
      }
      vm.totalCarrito = total;
    }

    /**
     * Guarda productos en el carrito utilizando localStorage
     * para que los datos persistan al recargar la pagina
     */
    function guardarCarrito() {
      localStorage.setItem("carritoNexusShop", JSON.stringify(vm.carrito));
    }

    /**
     * Carga el carrito desde localStorage
     * Se ejecuta al iniciar la aplicación
     */
    function cargarCarrito() {
      var guardado = localStorage.getItem("carritoNexusShop");
      if (guardado) {
        vm.carrito = JSON.parse(guardado);
        actualizarTotalCarrito();
      }
    }

    // ******************************************
    // FUNCIONES DE FILTRADO
    // ******************************************

    /**
     * Filtra productos por categoría
     * Se ejecuta cuando el usuario cambia la opción del dropdown
     */
    vm.filtrarPorCategoria = function () {
      // Si no hay categoría seleccionada, muestra todos
      if (vm.categoriaSeleccionada === "") {
        vm.productosFiltrados = vm.productos;
      } else {
        // Filtro: solo los que tienen la categoría seleccionada
        vm.productosFiltrados = vm.productos.filter(function (producto) {
          return producto.category === vm.categoriaSeleccionada;
        });
      }

      // Si hay texto en el buscador, aplico también ese filtro
      if (vm.busquedaProducto && vm.busquedaProducto !== "") {
        var busquedaLower = vm.busquedaProducto.toLowerCase();
        vm.productosFiltrados = vm.productosFiltrados.filter(
          function (producto) {
            return producto.title.toLowerCase().indexOf(busquedaLower) !== -1;
          },
        );
      }
    };

    /**
     * Filtra productos por nombre (buscador)
     */
    vm.filtrarPorBusqueda = function () {
      // Si el buscador está vacío, muestro según la categoría seleccionada
      if (!vm.busquedaProducto || vm.busquedaProducto === "") {
        if (vm.categoriaSeleccionada === "") {
          vm.productosFiltrados = vm.productos;
        } else {
          vm.productosFiltrados = vm.productos.filter(function (producto) {
            return producto.category === vm.categoriaSeleccionada;
          });
        }
      } else {
        // Filtro por nombre (búsqueda insensible a mayúsculas/minúsculas)
        var busquedaLower = vm.busquedaProducto.toLowerCase();
        vm.productosFiltrados = vm.productos.filter(function (producto) {
          return producto.title.toLowerCase().indexOf(busquedaLower) !== -1;
        });

        // Si hay categoría seleccionada, filtro también por categoría
        if (vm.categoriaSeleccionada !== "") {
          vm.productosFiltrados = vm.productosFiltrados.filter(
            function (producto) {
              return producto.category === vm.categoriaSeleccionada;
            },
          );
        }
      }
    };

    // ******************************************
    // CARGA DE PRODUCTOS DESDE LA API
    // ******************************************

    /**
     * Obtiene todos los productos de la FakeStoreAPI
     * y extrae las categorías para el dropdown
     */
    function cargarProductos() {
      $http
        .get("https://fakestoreapi.com/products")
        .then(function (response) {
          vm.productos = response.data;
          vm.productosFiltrados = response.data;

          // Extraer categorías únicas desde los productos ya cargados
          var cats = [];
          for (var i = 0; i < vm.productos.length; i++) {
            if (cats.indexOf(vm.productos[i].category) === -1) {
              cats.push(vm.productos[i].category);
            }
          }
          vm.categorias = cats;
        })
        .catch(function (error) {
          console.error("Error al cargar productos:", error);
          mostrarMensaje(
            "Error",
            "No se pudieron cargar los productos",
            "danger",
          );
        });
    }

    // *****************************************
    // FUNCIONES DEL CARRITO
    // *****************************************

    /**
     * Abre el modal del carrito
     * Se ejecuta cuando el usuario hace clic en el ícono del carrito
     */
    vm.abrirCarrito = function () {
      $("#carritoModal").modal("show");
    };

    /**
     * Muestra el modal de detalles de un producto
     * @param {object} producto - El producto seleccionado
     */
    vm.mostrarDetalles = function (producto) {
      vm.productoSeleccionado = producto;
      vm.cantidad = 1; // Reseteo la cantidad a 1 cada vez
      $("#detalleModal").modal("show");
    };

    /**
     * Agrega un producto al carrito
     * Si el producto ya estaba, solo aumento la cantidad
     */
    vm.agregarAlCarrito = function () {
      // Validación de cantidad
      if (!vm.cantidad || vm.cantidad < 1) {
        mostrarMensaje("Error", "La cantidad debe ser mayor a 0", "danger");
        return;
      }

      var existe = false;

      // Busco si el producto ya está en el carrito
      for (var i = 0; i < vm.carrito.length; i++) {
        if (vm.carrito[i].producto.id === vm.productoSeleccionado.id) {
          vm.carrito[i].cantidad += vm.cantidad;
          existe = true;
          break;
        }
      }

      if (!existe) {
        vm.carrito.push({
          producto: vm.productoSeleccionado,
          cantidad: vm.cantidad,
        });
      }

      // Actualiza el total y guardo en localStorage
      actualizarTotalCarrito();
      guardarCarrito();

      // Cierra el modal de detalles
      $("#detalleModal").modal("hide");

      // Muestra mensaje de éxito
      mostrarMensaje("¡Agregado!", "Producto agregado al carrito", "success");
    };

    /**
     * Actualiza el carrito cuando el usuario cambia una cantidad
     * Se llama desde el input de cantidad en el modal del carrito
     */
    vm.actualizarCarrito = function () {
      actualizarTotalCarrito();
      guardarCarrito();
    };

    /**
     * Elimina un producto del carrito
     * @param {number} id - El ID del producto a eliminar
     */
    vm.eliminarDelCarrito = function (id) {
      // Busco el índice del producto con ese ID
      for (var i = 0; i < vm.carrito.length; i++) {
        if (vm.carrito[i].producto.id === id) {
          vm.carrito.splice(i, 1); // Elimino usando splice
          break;
        }
      }

      // Actualiza todo
      actualizarTotalCarrito();
      guardarCarrito();

      // Muestra mensaje
      mostrarMensaje("Eliminado", "Producto eliminado del carrito", "danger");
    };

    // *** Procesa el pago y muestra un mensaje de éxito y vacía el carrito ***
    vm.procesarPago = function () {
      if (vm.carrito.length === 0) {
        mostrarMensaje(
          "Carrito vacío",
          "No hay productos en el carrito",
          "danger",
        );
        return;
      }

      var totalPago = vm.totalCarrito;

      vm.carrito = [];
      actualizarTotalCarrito();
      guardarCarrito();

      $("#carritoModal").modal("hide");

      mostrarMensaje(
        "¡Pago Exitoso!",
        "Gracias por su compra. Total pagado: $" + totalPago.toFixed(2),
        "success",
      );
    };

    // *** INICIALIZACIÓN ***

    // *** Estas funciones se ejecutan cuando la aplicación arranca ***

    cargarProductos(); // *** Traemos los productos de la API ***
    cargarCarrito(); // *** Recupera el carrito guardado (si hay) ***
  },
]);
