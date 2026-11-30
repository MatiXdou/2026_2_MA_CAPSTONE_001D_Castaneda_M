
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
    const btnImprimirProductos = document.getElementById("btnImprimirProductos");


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
    // IMPRIMIR SOLO PRODUCTOS CON STOCK BAJO / GUARDAR PDF
    // ==========================================
    btnImprimirProductos.addEventListener("click", function () {

        const minimo = parseInt(ddlMarcadorMinimo.value, 10);

        // Respeta el buscador y selecciona solo los productos bajo el mínimo.
        const filasVisibles = Array.from(cuerpoProductos.querySelectorAll("tr"))
            .filter(fila => fila.style.display !== "none" &&
                fila.cells[5] &&
                parseInt(fila.cells[5].textContent.trim(), 10) < minimo);

        if (filasVisibles.length === 0) {
            alert("No hay productos con stock bajo para imprimir.");
            return;
        }

        const ventana = window.open("", "_blank");

        if (!ventana) {
            alert("El navegador bloqueó la ventana de impresión. Permita ventanas emergentes.");
            return;
        }

        const fecha = new Date().toLocaleString("es-CL");
        const busqueda = txtBuscarProducto.value.trim();

        // Documento independiente: sin menús, botones ni columna Acciones.
        ventana.document.open();
        ventana.document.write(`
            <!DOCTYPE html>
            <html lang="es">
            <head>
                <meta charset="utf-8">
                <title>PRV - Productos con stock bajo</title>
                <style>
                    @page {
                        size: A4 landscape;
                        margin: 12mm;
                    }

                    * { box-sizing: border-box; }

                    body {
                        margin: 0;
                        color: #1f2937;
                        font-family: Arial, Helvetica, sans-serif;
                        font-size: 11px;
                        background: #fff;
                        -webkit-print-color-adjust: exact;
                        print-color-adjust: exact;
                    }

                    .reporte { width: 100%; }

                    .cabecera {
                        display: flex;
                        justify-content: space-between;
                        align-items: flex-start;
                        gap: 20px;
                        padding-bottom: 17px;
                        margin-bottom: 20px;
                        border-bottom: 3px solid #1e3a5f;
                    }

                    .marca {
                        color: #1e3a5f;
                        font-size: 11px;
                        font-weight: bold;
                        letter-spacing: 1.2px;
                        text-transform: uppercase;
                    }

                    h1 {
                        color: #172b49;
                        font-size: 25px;
                        margin: 8px 0 6px;
                        line-height: 1.2;
                    }

                    .subtitulo {
                        color: #66758b;
                        font-size: 11px;
                        margin: 0;
                    }

                    .sello {
                        display: inline-block;
                        padding: 8px 11px;
                        margin-top: 4px;
                        border: 1px solid #f3c7c7;
                        border-radius: 5px;
                        background: #fff4f4;
                        color: #b4232f;
                        font-weight: bold;
                        letter-spacing: 0.45px;
                        white-space: nowrap;
                    }

                    .resumen {
                        display: grid;
                        grid-template-columns: repeat(3, 1fr);
                        gap: 12px;
                        margin-bottom: 18px;
                    }

                    .dato {
                        padding: 12px 15px;
                        background: #f6f8fb;
                        border: 1px solid #e2e8f0;
                        border-left: 3px solid #315a85;
                        border-radius: 5px;
                    }

                    .dato .etiqueta {
                        color: #64748b;
                        font-size: 10px;
                        font-weight: bold;
                        text-transform: uppercase;
                        letter-spacing: 0.5px;
                    }

                    .dato .valor {
                        display: block;
                        margin-top: 7px;
                        color: #182b45;
                        font-size: 16px;
                        font-weight: bold;
                    }

                    .filtro {
                        margin: -4px 0 14px;
                        color: #475569;
                        font-size: 11px;
                    }

                    .seccion {
                        display: flex;
                        justify-content: space-between;
                        align-items: baseline;
                        margin: 5px 0 10px;
                    }

                    .seccion h2 {
                        margin: 0;
                        color: #1e3a5f;
                        font-size: 14px;
                    }

                    .seccion .detalle { color: #64748b; font-size: 10px; }

                    table {
                        width: 100%;
                        border-collapse: collapse;
                        table-layout: fixed;
                        border: 1px solid #dbe2ea;
                    }

                    thead { display: table-header-group; }

                    th {
                        padding: 10px 8px;
                        background: #eaf0f6;
                        color: #223954;
                        border-bottom: 2px solid #bfcbd8;
                        text-align: left;
                        font-size: 10px;
                        font-weight: bold;
                    }

                    td {
                        padding: 10px 8px;
                        border-bottom: 1px solid #e2e8f0;
                        color: #334155;
                        font-size: 10px;
                        vertical-align: middle;
                        overflow-wrap: anywhere;
                    }

                    tbody tr:nth-child(even) { background: #f8fafc; }
                    tr { break-inside: avoid; page-break-inside: avoid; }

                    .stock-bajo { color: #b91c1c; font-weight: bold; }
                    .estado-activo { color: #166534; font-weight: bold; }
                    .estado-inactivo { color: #475569; font-weight: bold; }

                    .pie {
                        display: flex;
                        justify-content: space-between;
                        gap: 16px;
                        margin-top: 18px;
                        padding-top: 10px;
                        border-top: 1px solid #dbe2ea;
                        font-size: 10px;
                        color: #64748b;
                    }

                    @media print {
                        body { background: #fff; }
                        .reporte { width: 100%; }
                    }
                </style>
            </head>
            <body>
                <main class="reporte">
                    <header class="cabecera">
                        <div>
                            <div class="marca">PRV · Gestión de inventario</div>
                            <h1>Productos con stock bajo</h1>
                            <p class="subtitulo">Reporte de productos bajo el marcador mínimo seleccionado.</p>
                        </div>
                        <div class="sello">ALERTA DE STOCK</div>
                    </header>

                    <section class="resumen">
                        <div class="dato">
                            <div class="etiqueta">Fecha de emisión</div>
                            <span class="valor" id="fechaReporte"></span>
                        </div>
                        <div class="dato">
                            <div class="etiqueta">Marcador mínimo</div>
                            <span class="valor" id="minimoReporte"></span>
                        </div>
                        <div class="dato">
                            <div class="etiqueta">Productos con stock bajo</div>
                            <span class="valor" id="totalReporte"></span>
                        </div>
                    </section>

                    <div class="filtro" id="filtroReporte"></div>

                    <div class="seccion">
                        <h2>Detalle de productos</h2>
                        <span class="detalle">Stock inferior al marcador mínimo</span>
                    </div>

                    <table>
                        <thead>
                            <tr>
                                <th style="width: 7%;">ID</th>
                                <th style="width: 18%;">Nombre</th>
                                <th style="width: 25%;">Descripción</th>
                                <th style="width: 14%;">Precio normal</th>
                                <th style="width: 14%;">Precio mayorista</th>
                                <th style="width: 12%;">Stock</th>
                                <th style="width: 10%;">Estado</th>
                            </tr>
                        </thead>
                        <tbody id="filasReporte"></tbody>
                    </table>

                    <footer class="pie">
                        <span>PRV - Planificador de Recursos de Ventas</span>
                        <span>Reporte de uso interno · Inventario</span>
                    </footer>
                </main>
            </body>
            </html>
        `);
        ventana.document.close();

        // Los valores se insertan como texto para respetar los datos reales.
        ventana.document.getElementById("fechaReporte").textContent = fecha;
        ventana.document.getElementById("minimoReporte").textContent = minimo;
        ventana.document.getElementById("totalReporte").textContent = filasVisibles.length;

        if (busqueda !== "") {
            ventana.document.getElementById("filtroReporte").textContent =
                "Búsqueda aplicada: " + busqueda;
        }

        const cuerpoReporte = ventana.document.getElementById("filasReporte");

        filasVisibles.forEach(function (fila) {

            const celdas = fila.cells;
            const stock = parseInt(celdas[5].textContent.trim(), 10);
            const valores = [
                celdas[0].textContent.trim(),
                celdas[1].textContent.trim(),
                celdas[2].textContent.trim(),
                celdas[3].textContent.trim(),
                celdas[4].textContent.trim(),
                stock + " - Bajo",
                celdas[6].textContent.trim()
            ];

            const filaReporte = ventana.document.createElement("tr");

            valores.forEach(function (valor, indice) {
                const celda = ventana.document.createElement("td");
                celda.textContent = valor;

                if (indice === 5) {
                    celda.className = "stock-bajo";
                }
                if (indice === 6) {
                    celda.className = valor === "Activo"
                        ? "estado-activo" : "estado-inactivo";
                }

                filaReporte.appendChild(celda);
            });

            cuerpoReporte.appendChild(filaReporte);
        });

        // El navegador permite imprimir o seleccionar «Guardar como PDF».
        ventana.setTimeout(function () {
            ventana.focus();
            ventana.print();
        }, 250);
    });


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
