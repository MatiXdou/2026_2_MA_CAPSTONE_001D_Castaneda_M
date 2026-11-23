
document.addEventListener("DOMContentLoaded", function () {

    // ==========================================
    // PANELES
    // ==========================================
    const panelListadoProductos = document.getElementById("panelListadoProductos");
    const panelFormularioProducto = document.getElementById("panelFormularioProducto");


    // ==========================================
    // BOTONES
    // ==========================================
    const btnNuevoProducto = document.getElementById("btnNuevoProducto");
    const btnCancelarProducto = document.getElementById("btnCancelarProducto");


    // ==========================================
    // FORMULARIO
    // ==========================================
    const formProducto = document.getElementById("formProducto");


    // ==========================================
    // TABLA
    // ==========================================
    const cuerpoProductos = document.getElementById("cuerpoProductos");


    // ==========================================
    // CAMPOS
    // ==========================================
    const lblTituloFormulario = document.getElementById("lblTituloFormulario");
    const txtBuscarProducto = document.getElementById("txtBuscarProducto");
    const txtNombre = document.getElementById("txtNombre");
    const txtDescripcion = document.getElementById("txtDescripcion");
    const txtPrecioVenta = document.getElementById("txtPrecioVenta");
    const txtPrecioMayorista = document.getElementById("txtPrecioMayorista");
    const txtStock = document.getElementById("txtStock");
    const ddlEstado = document.getElementById("ddlEstado");

    const ddlMarcadorMinimo = document.getElementById("ddlMarcadorMinimo");


    // null = nuevo producto
    // fila = producto que se está editando
    let filaEditando = null;


    // ==========================================
    // MARCADOR MÍNIMO DE STOCK
    // ==========================================
    function actualizarAlertasStock() {

        const minimo = parseInt(ddlMarcadorMinimo.value);

        const filas = cuerpoProductos.querySelectorAll("tr");

        filas.forEach(function (fila) {

            const celdaStock = fila.cells[5];

            if (!celdaStock) {
                return;
            }

            const stock = parseInt(celdaStock.textContent.trim());

            // Quitar alerta anterior
            const alertaAnterior =
                celdaStock.querySelector(".indicador-stock");

            if (alertaAnterior) {
                alertaAnterior.remove();
            }

            // Mostrar círculo rojo y texto Bajo
            if (stock < minimo) {

                const indicador = document.createElement("span");
                indicador.className = "indicador-stock";

                const circulo = document.createElement("span");
                circulo.className = "alerta-stock";

                const texto = document.createElement("span");
                texto.className = "text-danger fw-semibold ms-1";
                texto.textContent = "Bajo";

                indicador.appendChild(circulo);
                indicador.appendChild(texto);

                celdaStock.appendChild(indicador);
            }

        });
    }


    // Actualizar al cambiar el marcador
    ddlMarcadorMinimo.addEventListener("change", actualizarAlertasStock);

    // Mostrar alertas al cargar la página
    actualizarAlertasStock();


    // ==========================================
    // NUEVO PRODUCTO
    // ==========================================
    btnNuevoProducto.addEventListener("click", function () {

        filaEditando = null;
        formProducto.reset();
        ddlEstado.value = "Activo";

        lblTituloFormulario.textContent = "Nuevo producto";

        panelListadoProductos.style.display = "none";
        panelFormularioProducto.style.display = "block";
    });


    // ==========================================
    // CANCELAR
    // ==========================================
    btnCancelarProducto.addEventListener("click", function () {

        formProducto.reset();
        filaEditando = null;

        panelFormularioProducto.style.display = "none";
        panelListadoProductos.style.display = "block";
    });


    // ==========================================
    // GUARDAR / MODIFICAR
    // ==========================================
    formProducto.addEventListener("submit", async function (event) {

        event.preventDefault();

        const valorNombre = txtNombre.value.trim();
        const valorDescripcion = txtDescripcion.value.trim();
        const valorPrecioVenta = parseInt(txtPrecioVenta.value);
        const valorPrecioMayorista = parseInt(txtPrecioMayorista.value);
        const valorStock = parseInt(txtStock.value);
        const valorEstado = ddlEstado.value;



        if (valorNombre === "") {
            alert("Debe ingresar el nombre del producto.");
            txtNombre.focus();
            return;
        }

        if (valorDescripcion === "") {
            alert("Debe ingresar la descripción del producto.");
            txtDescripcion.focus();
            return;
        }

        if (!Number.isInteger(valorPrecioVenta) || valorPrecioVenta <= 0) {
            alert("El precio normal debe ser mayor que cero.");
            txtPrecioVenta.focus();
            return;
        }

        if (!Number.isInteger(valorPrecioMayorista) || valorPrecioMayorista <= 0) {
            alert("El precio mayorista debe ser mayor que cero.");
            txtPrecioMayorista.focus();
            return;
        }

        if (!Number.isInteger(valorStock) || valorStock < 0) {
            alert("El stock debe ser cero o mayor.");
            txtStock.focus();
            return;
        }


        if (valorPrecioMayorista > valorPrecioVenta) {

            alert("El precio mayorista no puede ser mayor al precio normal.");

            txtPrecioMayorista.focus();
            return;
        }



        let claseEstado = "bg-success";

        if (valorEstado === "Inactivo") {
            claseEstado = "bg-secondary";
        }


        // ======================================
        // MODIFICAR PRODUCTO EXISTENTE
        // ======================================
        if (filaEditando !== null) {

            const idProducto =
                parseInt(filaEditando.cells[0].textContent);

            const producto = {
                idProducto: idProducto,
                nombre: valorNombre,
                descripcion: valorDescripcion,
                precioVenta: valorPrecioVenta,
                precioMayorista: valorPrecioMayorista,
                stock: valorStock,
                estado: valorEstado
            };


            const respuesta =
                await fetch("/Producto/Editar", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(producto)
                });


            if (!respuesta.ok) {

                alert("No fue posible modificar el producto.");
                return;
            }


            // Actualizar la fila visualmente
            const celdas = filaEditando.cells;

            celdas[1].textContent = valorNombre;
            celdas[2].textContent = valorDescripcion;

            celdas[3].textContent =
                "$" + valorPrecioVenta.toLocaleString("es-CL");

            celdas[4].textContent =
                "$" + valorPrecioMayorista.toLocaleString("es-CL");

            celdas[5].textContent = valorStock;

            celdas[6].innerHTML =
                `<span class="badge ${claseEstado}">${valorEstado}</span>`;

            alert("Producto modificado correctamente.");
        }


        // ======================================
        // NUEVO PRODUCTO
        // ======================================
        else {

            const producto = {
                nombre: valorNombre,
                descripcion: valorDescripcion,
                precioVenta: valorPrecioVenta,
                precioMayorista: valorPrecioMayorista,
                stock: valorStock,
                estado: valorEstado
            };


            const confirmar =
                confirm("¿Desea crear el producto " + valorNombre + "?");

            if (!confirmar) {
                return;
            }


            const respuesta =
                await fetch("/Producto/Crear", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(producto)
                });


            if (!respuesta.ok) {

                alert("No fue posible crear el producto.");
                return;
            }


            const resultado = await respuesta.json();


            // Agregar nueva fila a la tabla
            const nuevaFila = cuerpoProductos.insertRow();

            nuevaFila.innerHTML = `
                <td>${resultado.idProducto}</td>
                <td>${valorNombre}</td>
                <td>${valorDescripcion}</td>
                <td>$${valorPrecioVenta.toLocaleString("es-CL")}</td>
                <td>$${valorPrecioMayorista.toLocaleString("es-CL")}</td>
                <td>${valorStock}</td>
                <td>
                    <span class="badge ${claseEstado}">
                        ${valorEstado}
                    </span>
                </td>
                <td class="text-end">
                    <button type="button"
                            class="btn btn-sm btn-outline-primary btn-editar"
                            title="Editar">
                        ✏️
                    </button>
                </td>
            `;

            alert("Producto creado correctamente.");
        }


        // Actualizar alertas después de guardar o modificar
        actualizarAlertasStock();


        formProducto.reset();
        filaEditando = null;

        panelFormularioProducto.style.display = "none";
        panelListadoProductos.style.display = "block";
    });


    // ==========================================
    // EDITAR
    // ==========================================
    cuerpoProductos.addEventListener("click", function (event) {

        const botonEditar = event.target.closest(".btn-editar");

        if (botonEditar) {

            filaEditando = botonEditar.closest("tr");

            const celdas = filaEditando.cells;

            txtNombre.value =
                celdas[1].textContent.trim();

            txtDescripcion.value =
                celdas[2].textContent.trim();

            txtPrecioVenta.value =
                celdas[3].textContent
                    .replace("$", "")
                    .replaceAll(".", "")
                    .replaceAll(",", "")
                    .trim();

            txtPrecioMayorista.value =
                celdas[4].textContent
                    .replace("$", "")
                    .replaceAll(".", "")
                    .replaceAll(",", "")
                    .trim();

            // Obtener solo el número, sin el texto Bajo
            txtStock.value =
                parseInt(celdas[5].textContent.trim());

            ddlEstado.value =
                celdas[6].textContent.trim();

            lblTituloFormulario.textContent =
                "Editar producto";

            panelListadoProductos.style.display = "none";
            panelFormularioProducto.style.display = "block";
        }
    });


    // ==========================================
    // BUSCAR PRODUCTO
    // ==========================================
    txtBuscarProducto.addEventListener("input", function () {

        const textoBuscar =
            txtBuscarProducto.value.toLowerCase().trim();

        const filas =
            cuerpoProductos.querySelectorAll("tr");

        filas.forEach(function (fila) {

            const contenidoFila =
                fila.textContent.toLowerCase();

            if (contenidoFila.includes(textoBuscar)) {
                fila.style.display = "";
            }
            else {
                fila.style.display = "none";
            }
        });
    });

});
