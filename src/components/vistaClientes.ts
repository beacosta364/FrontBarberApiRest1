import { listarClientes, buscarClientePorId, guardarCliente, actualizarCliente, eliminarCliente } from "../services/clienteApi";

export async function clientesView(): Promise<string> {
    try {
        const clientes = await listarClientes();

        return `
            <section class="modulo-clientes">

                <div class="encabezado-modulo">
                    <div>
                        <h2>Gestión de clientes</h2>
                        <p>Administra la información de tus clientes.</p>
                    </div>

                    <button class="btn-primario" id="btnNuevoCliente">
                        + Nuevo cliente
                    </button>
                </div>


                <div class="busqueda-cliente">
                    <input
                        type="number"
                        id="buscarId"
                        placeholder="Ingrese el ID del cliente"
                        min="1"
                    >

                    <button class="btn-primario" id="btnBuscar">
                        Buscar
                    </button>

                    <button class="btn-secundario" id="btnMostrarTodos">
                        Mostrar todos
                    </button>
                </div>


                <form id="formCliente" class="formulario-cliente" hidden>
                    <h3 id="tituloFormulario">Registrar nuevo cliente</h3>

                    <div class="campo-formulario">
                        <label for="nombre">Nombre completo</label>
                        <input type="text" id="nombre" name="nombre" required>
                    </div>

                    <div class="campo-formulario">
                        <label for="telefono">Teléfono</label>
                        <input
                            type="tel"
                            id="telefono"
                            name="telefono"
                            inputmode="numeric"
                            pattern="[0-9]+"
                            maxlength="15"
                            required
                        >
                    </div>

                    <div class="campo-formulario">
                        <label for="correo">Correo electrónico</label>
                        <input type="email" id="correo" name="correo" required>
                    </div>

                    <div class="acciones-formulario">
                        <button type="submit" class="btn-primario" id="btnGuardar">
                            Guardar cliente
                        </button>

                        <button type="button" class="btn-secundario" id="btnCancelar">
                            Cancelar
                        </button>
                    </div>

                    <p id="mensajeFormulario"></p>
                </form>

                <div class="tabla-contenedor">
                    <table class="tabla-clientes">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Nombre</th>
                                <th>Teléfono</th>
                                <th>Correo</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>

                        <tbody id="cuerpoTabla">
                            ${clientes.map(cliente => `
                                <tr>
                                    <td>${cliente.id}</td>
                                    <td>${cliente.nombre}</td>
                                    <td>${cliente.telefono}</td>
                                    <td>${cliente.correo}</td>
                                    <td>
                                        <button
                                            class="btn-editar"
                                            data-id="${cliente.id}"
                                        >
                                            Editar
                                        </button>

                                        <button
                                            class="btn-eliminar"
                                            data-id="${cliente.id}"
                                        >
                                            Eliminar
                                        </button>
                                    </td>
                                </tr>
                            `).join("")}
                        </tbody>
                    </table>
                </div>

            </section>
        `;
    } catch (error) {
        console.error(error);

        return `
            <section class="modulo-clientes">
                <h2>Gestión de clientes</h2>
                <p class="mensaje-error">
                    No fue posible cargar los clientes.
                    Verifica la conexión con el servidor.
                </p>
            </section>
        `;
    }
}

export function configurarFormularioCliente(): void {

    const btnNuevo = document.querySelector<HTMLButtonElement>("#btnNuevoCliente");
    const formulario = document.querySelector<HTMLFormElement>("#formCliente");
    const btnCancelar = document.querySelector<HTMLButtonElement>("#btnCancelar");
    const mensaje = document.querySelector<HTMLParagraphElement>("#mensajeFormulario");

    const titulo = document.querySelector<HTMLHeadingElement>("#tituloFormulario");
    const btnGuardar = document.querySelector<HTMLButtonElement>("#btnGuardar");

    const inputNombre = document.querySelector<HTMLInputElement>("#nombre");
    const inputTelefono = document.querySelector<HTMLInputElement>("#telefono");
    inputTelefono?.addEventListener("input", () => {
    inputTelefono.value = inputTelefono.value.replace(/[^0-9]/g, "");
    });
    const inputCorreo = document.querySelector<HTMLInputElement>("#correo");

    const inputBuscar = document.querySelector<HTMLInputElement>("#buscarId");
    const btnBuscar = document.querySelector<HTMLButtonElement>("#btnBuscar");
    const btnMostrarTodos = document.querySelector<HTMLButtonElement>("#btnMostrarTodos");

    const cuerpoTabla = document.querySelector<HTMLTableSectionElement>(
        ".tabla-clientes tbody"
    );

    if (
        !btnNuevo || !formulario || !btnCancelar || !mensaje ||
        !titulo || !btnGuardar || !inputNombre ||
        !inputTelefono || !inputCorreo
    ) {
        return;
    }

    let clienteId: number | null = null;

    btnNuevo.addEventListener("click", () => {

        formulario.reset();
        clienteId = null;

        titulo.textContent = "Registrar nuevo cliente";
        btnGuardar.textContent = "Guardar cliente";

        mensaje.textContent = "";
        formulario.hidden = false;
    });

    btnCancelar.addEventListener("click", () => {

        formulario.reset();
        formulario.hidden = true;

        clienteId = null;
        mensaje.textContent = "";
    });

    btnBuscar?.addEventListener("click", async () => {

        const id = Number(inputBuscar?.value);

        if (!inputBuscar?.value || !Number.isInteger(id) || id <= 0) {
            alert("Ingrese un ID válido.");
            return;
        }

        try {

            const cliente = await buscarClientePorId(id);

            if (cuerpoTabla) {

                cuerpoTabla.innerHTML = `
                    <tr>
                        <td>${cliente.id}</td>
                        <td>${cliente.nombre}</td>
                        <td>${cliente.telefono}</td>
                        <td>${cliente.correo}</td>
                        <td class="acciones-tabla">

                            <button class="btn-editar" data-id="${cliente.id}">
                                Editar
                            </button>

                            <button class="btn-eliminar" data-id="${cliente.id}">
                                Eliminar
                            </button>

                        </td>
                    </tr>
                `;
            }

        } catch (error) {

            alert(
                error instanceof Error
                    ? error.message
                    : "Error al buscar el cliente."
            );
        }
    });


    btnMostrarTodos?.addEventListener("click", async () => {

        const contenido = document.querySelector<HTMLElement>("#contenido");

        if (contenido) {

            contenido.innerHTML = await clientesView();

            configurarFormularioCliente();
        }
    });


    cuerpoTabla?.addEventListener("click", async (event) => {

        const objetivo = event.target;

        if (!(objetivo instanceof HTMLElement)) {
            return;
        }

        const boton = objetivo.closest<HTMLButtonElement>(
            ".btn-editar, .btn-eliminar"
        );

        if (!boton) {
            return;
        }

        const id = Number(boton.dataset.id);
        const fila = boton.closest("tr");

        if (!fila) {
            return;
        }


        if (boton.classList.contains("btn-editar")) {

            const celdas = fila.querySelectorAll("td");

            clienteId = id;

            inputNombre.value = celdas[1].textContent ?? "";
            inputTelefono.value = celdas[2].textContent ?? "";
            inputCorreo.value = celdas[3].textContent ?? "";

            titulo.textContent = "Editar cliente";
            btnGuardar.textContent = "Actualizar cliente";

            mensaje.textContent = "";
            formulario.hidden = false;
        }

        if (boton.classList.contains("btn-eliminar")) {

            const confirmar = confirm(
                "¿Estás seguro de que deseas eliminar este cliente?"
            );

            if (!confirmar) {
                return;
            }

            try {

                await eliminarCliente(id);

                const contenido = document.querySelector<HTMLElement>("#contenido");

                if (contenido) {

                    contenido.innerHTML = await clientesView();

                    configurarFormularioCliente();
                }

            } catch (error) {

                console.error(error);

                alert(
                    error instanceof Error
                        ? error.message
                        : "No fue posible eliminar el cliente."
                );
            }
        }

    });

    formulario.addEventListener("submit", async (event) => {

        event.preventDefault();

        const datos = new FormData(formulario);

        const cliente = {
            nombre: String(datos.get("nombre")).trim(),
            telefono: String(datos.get("telefono")).trim(),
            correo: String(datos.get("correo")).trim()
        };

        try {

            if (clienteId === null) {
                await guardarCliente(cliente);

            } else {

                await actualizarCliente(clienteId, cliente);
            }

            const contenido = document.querySelector<HTMLElement>("#contenido");

            if (contenido) {

                contenido.innerHTML = await clientesView();

                configurarFormularioCliente();
            }

        } catch (error) {

            console.error(error);

            mensaje.textContent = error instanceof Error
                ? error.message
                : "No fue posible guardar los cambios.";

            mensaje.style.color = "red";
        }
    });

}
