document.addEventListener("DOMContentLoaded", function () {

    // ==========================================
    // PANELES
    // ==========================================
    const panelListadoEmpresas = document.getElementById("panelListadoEmpresas");
    const panelFormularioEmpresa = document.getElementById("panelFormularioEmpresa");

    // ==========================================
    // BOTONES
    // ==========================================
    const btnNuevaEmpresa = document.getElementById("btnNuevaEmpresa");
    const btnCancelarEmpresa = document.getElementById("btnCancelarEmpresa");

    // ==========================================
    // FORMULARIO
    // ==========================================
    const formEmpresa = document.getElementById("formEmpresa");

    // ==========================================
    // TABLA
    // ==========================================
    const cuerpoEmpresas = document.getElementById("cuerpoEmpresas");
    const lblCantidadEmpresas = document.getElementById("lblCantidadEmpresas");

    // ==========================================
    // CAMPOS
    // ==========================================
    const lblTituloFormulario = document.getElementById("lblTituloFormulario");
    const txtBuscarEmpresa = document.getElementById("txtBuscarEmpresa");
    const txtRut = document.getElementById("txtRut");
    const txtRazonSocial = document.getElementById("txtRazonSocial");
    const txtEmail = document.getElementById("txtEmail");
    const txtTelefono = document.getElementById("txtTelefono");
    const txtDireccion = document.getElementById("txtDireccion");
    const txtNombreAdministrador = document.getElementById("txtNombreAdministrador");
    const txtEmailAdministrador = document.getElementById("txtEmailAdministrador");
    const ddlEstado = document.getElementById("ddlEstado");

    // null = nueva empresa
    // fila = empresa que se está editando
    let filaEditando = null;

    // ==========================================
    // NUEVA EMPRESA
    // ==========================================
    btnNuevaEmpresa.addEventListener("click", function () {

        filaEditando = null;
        formEmpresa.reset();
        ddlEstado.value = "Activa";
        lblTituloFormulario.textContent = "Nueva empresa";
        panelListadoEmpresas.style.display = "none";
        panelFormularioEmpresa.style.display = "block";

    });

    // ==========================================
    // CANCELAR
    // ==========================================
    btnCancelarEmpresa.addEventListener("click", function () {

        formEmpresa.reset();
        filaEditando = null;
        panelFormularioEmpresa.style.display = "none";
        panelListadoEmpresas.style.display = "block";

    });


    // ==========================================
    // GUARDAR / MODIFICAR
    // ==========================================
    formEmpresa.addEventListener("submit", async function (event) {

        event.preventDefault();

        const valorRut = txtRut.value.trim();
        const valorRazonSocial = txtRazonSocial.value.trim();
        const valorEmail = txtEmail.value.trim();
        const valorTelefono = txtTelefono.value.trim();
        const valorDireccion = txtDireccion.value.trim();
        const valorNombreAdministrador = txtNombreAdministrador.value.trim();
        const valorEmailAdministrador = txtEmailAdministrador.value.trim();
        const valorEstado = ddlEstado.value;



        if (valorRut === "" || !validarRut(valorRut)) {

            txtRut.classList.add("is-invalid");

            alert(valorRut === ""
                ? "Debe ingresar el RUT de la empresa."
                : "El RUT ingresado no es válido.");

            txtRut.focus();
            return;
        }

        txtRut.classList.remove("is-invalid");


        if (valorRazonSocial === "") {
            alert("Debe ingresar la Razón Social.");
            txtRazonSocial.focus();
            return;
        }

        if (valorDireccion === "") {
            alert("Debe ingresar la Dirección.");
            txtDireccion.focus();
            return;
        }

        if (valorNombreAdministrador === "") {
            alert("Debe ingresar el Nombre del Administrador.");
            txtNombreAdministrador.focus();
            return;
        }


        let claseEstado = "bg-success";

        if (valorEstado === "Inactiva") {
            claseEstado = "bg-secondary";
        }

        // ======================================
        // MODIFICAR EMPRESA EXISTENTE
        // ======================================
        if (filaEditando !== null) {

            const idEmpresa = parseInt(filaEditando.cells[0].textContent);

            const empresa = {
                idEmpresa: idEmpresa,
                rut: valorRut,
                razonSocial: valorRazonSocial,
                EmailCorporativo: valorEmail,
                telefono: valorTelefono,
                direccion: valorDireccion,
                estado: valorEstado === "Activa",
                nombreAdministrador: valorNombreAdministrador,
                emailAdministrador: valorEmailAdministrador
            };


            const respuesta =
                await fetch("/Empresa/Modificar", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(empresa)
                });

            if (!respuesta.ok) {

                const mensaje = await respuesta.text();

                alert(mensaje);

                return;
            }

            // Actualizar la fila visualmente
            const celdas = filaEditando.cells;
            celdas[1].textContent = valorRut;
            celdas[2].textContent = valorRazonSocial;
            celdas[3].textContent = valorEmail;
            celdas[4].textContent = valorTelefono;
            celdas[5].textContent = valorDireccion;
            celdas[6].innerHTML = `<span class="badge ${claseEstado}">${valorEstado}</span>`;
            celdas[8].textContent = valorNombreAdministrador;
            celdas[9].textContent = valorEmailAdministrador;

            alert("Empresa modificada correctamente.");

        }


        // ======================================
        // NUEVA EMPRESA
        // ======================================
        else {

            const empresa = {
                rut: valorRut,
                razonSocial: valorRazonSocial,
                EmailCorporativo: valorEmail,
                telefono: valorTelefono,
                direccion: valorDireccion,
                estado: valorEstado === "Activa",
                nombreAdministrador: valorNombreAdministrador,
                emailAdministrador: valorEmailAdministrador
            };

            const confirmar = confirm("¿Desea crear la empresa " + valorRazonSocial + "?"
            );

            if (!confirmar) {
                return;
            }

            const respuesta =
                await fetch("/Empresa/Crear", {

                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(empresa)
                });


            if (!respuesta.ok) {

                const mensaje = await respuesta.text();

                alert(mensaje);

                return;
            }

            alert("Empresa creada correctamente.");
            window.location.reload();
        }

        //actualizarCantidadEmpresas();

        formEmpresa.reset();
        filaEditando = null;
        panelFormularioEmpresa.style.display = "none";
        panelListadoEmpresas.style.display = "block";

    });


    // ==========================================
    // EDITAR Y ELIMINAR
    // ==========================================
    cuerpoEmpresas.addEventListener("click", async function (event) {

        const botonEditar = event.target.closest(".btn-editar");
       
        // ======================================
        // EDITAR
        // ======================================
        if (botonEditar) {

            filaEditando = botonEditar.closest("tr");
            const celdas = filaEditando.cells;

            txtRut.value = celdas[1].textContent.trim();
            txtRazonSocial.value = celdas[2].textContent.trim();
            txtEmail.value = celdas[3].textContent.trim();
            txtTelefono.value = celdas[4].textContent.trim();
            txtDireccion.value = celdas[5].textContent.trim();
            ddlEstado.value = celdas[6].textContent.trim();
            txtNombreAdministrador.value = celdas[8].textContent.trim();
            txtEmailAdministrador.value = celdas[9].textContent.trim();

            lblTituloFormulario.textContent = "Editar empresa";
            panelListadoEmpresas.style.display = "none";
            panelFormularioEmpresa.style.display = "block";
        }



    });


    // ==========================================
    // BUSCAR EMPRESA
    // ==========================================
    txtBuscarEmpresa.addEventListener("input", function () {

        const textoBuscar = txtBuscarEmpresa.value.toLowerCase().trim();
        const filas = cuerpoEmpresas.querySelectorAll("tr");

        filas.forEach(function (fila) {

            const contenidoFila = fila.textContent.toLowerCase();

            if (contenidoFila.includes(textoBuscar)) {
                fila.style.display = "";
            }
            else {
                fila.style.display = "none";
            }
        });
    });

    // ==========================================
    // ACTUALIZAR CANTIDAD
    // ==========================================
    function actualizarCantidadEmpresas() {

        lblCantidadEmpresas.textContent = cuerpoEmpresas.rows.length;
    }

});

// ==========================================
// VALIDAR RUT AL SALIR DEL CAMPO
// ==========================================


document.getElementById("txtRut").addEventListener("blur", function () {

    const rut = this.value.trim();

    if (rut === "") {
        this.classList.remove("is-invalid");
        return;
    }

    if (!validarRut(rut)) {
        this.classList.add("is-invalid");
    }
    else {
        this.classList.remove("is-invalid");
    }

});



function validarRut(rut) {

    rut = rut.replace(/\./g, "").replace(/-/g, "").toUpperCase();

    if (!/^\d{7,8}[0-9K]$/.test(rut)) {
        return false;
    }

    let suma = 0;
    let multiplicador = 2;

    for (let i = rut.length - 2; i >= 0; i--) {

        suma += parseInt(rut[i]) * multiplicador;

        multiplicador = multiplicador === 7 ? 2 : multiplicador + 1;
    }

    const resultado = 11 - (suma % 11);

    const digito = resultado === 11 ? "0"
        : resultado === 10 ? "K"
            : resultado.toString();

    return digito === rut.slice(-1);
}