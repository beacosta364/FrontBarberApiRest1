import {listarServicios,guardarServicio,actualizarServicio,eliminarServicio,buscarServicioPorId} from "../services/servicioApi";

export async function serviciosView(): Promise<string> {
    try {
        const servicios = await listarServicios();

        return `
            <section class="modulo-servicios">

                <div class="encabezado-servicios">
                    <div>
                        <h2>Gestión de Servicios</h2>
                        <p>Administra los servicios ofrecidos por la barbería.</p>
                    </div>

                    <button id="btnNuevoServicio" class="btn-nuevo-servicio">
                        + Nuevo servicio
                    </button>
                </div>

                <div class="busqueda-servicios">
                    <input
                        type="number"
                        id="buscarIdServicio"
                        placeholder="Buscar servicio por ID"
                        min="1"
                    >

                    <button class="btn-buscar-servicio" id="btnBuscarServicio">
                        Buscar
                    </button>

                    <button class="btn-mostrar-servicios" id="btnMostrarServicios">
                        Mostrar todos
                    </button>
                </div>

                <form id="formularioServicio" class="formulario-servicio" hidden>
                    <h3 id="tituloFormularioServicio">Registrar servicio</h3>

                    <div class="campo-servicio">
                        <label for="nombreServicio">Nombre</label>
                        <input
                            type="text"
                            id="nombreServicio"
                            name="nombre"
                            required
                        >
                    </div>

                    <div class="campo-servicio">
                        <label for="descripcionServicio">Descripción</label>
                        <textarea
                            id="descripcionServicio"
                            name="descripcion"
                            rows="3"
                            required
                        ></textarea>
                    </div>

                    <div class="campo-servicio">
                        <label for="precioServicio">Precio</label>
                        <input
                            type="number"
                            id="precioServicio"
                            name="precio"
                            min="0.01"
                            step="0.01"
                            required
                        >
                    </div>

                    <p id="mensajeFormularioServicio"></p>

                    <div class="acciones-formulario-servicio">
                        <button type="submit" id="btnGuardarServicio">
                            Guardar servicio
                        </button>

                        <button type="button" id="btnCancelarServicio">
                            Cancelar
                        </button>
                    </div>
                </form>

                <div class="tabla-servicios-contenedor">
                    <table class="tabla-servicios">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Nombre</th>
                                <th>Descripción</th>
                                <th>Precio</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>

                        <tbody id="cuerpoTablaServicios">
                            ${servicios.map(servicio => `
                                <tr>
                                    <td>${servicio.id}</td>
                                    <td>${servicio.nombre}</td>
                                    <td>${servicio.descripcion}</td>
                                    <td>${servicio.precio.toLocaleString("es-CO", {
                                        style: "currency",
                                        currency: "COP",
                                        maximumFractionDigits: 2
                                    })}</td>
                                    <td class="acciones-servicios">
                                        <button
                                            class="btn-editar-servicio"
                                            data-id="${servicio.id}"
                                        >
                                            Editar
                                        </button>

                                        <button
                                            class="btn-eliminar-servicio"
                                            data-id="${servicio.id}"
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
        console.error("Error al cargar servicios:", error);

        return `
            <section class="modulo-servicios">
                <h2>Gestión de Servicios</h2>
                <p>No fue posible cargar los servicios. Verifica la conexión con el servidor.</p>
            </section>
        `;
    }
}

export function configurarFormularioServicio(): void {

    const btnNuevo = document.querySelector<HTMLButtonElement>("#btnNuevoServicio");
    const formulario = document.querySelector<HTMLFormElement>("#formularioServicio");
    const btnCancelar = document.querySelector<HTMLButtonElement>("#btnCancelarServicio");

    const titulo = document.querySelector<HTMLHeadingElement>("#tituloFormularioServicio");
    const mensaje = document.querySelector<HTMLParagraphElement>("#mensajeFormularioServicio");
    const btnGuardar = document.querySelector<HTMLButtonElement>("#btnGuardarServicio");

    const inputNombre = document.querySelector<HTMLInputElement>("#nombreServicio");
    const inputDescripcion = document.querySelector<HTMLTextAreaElement>("#descripcionServicio");
    const inputPrecio = document.querySelector<HTMLInputElement>("#precioServicio");

    const inputBuscar = document.querySelector<HTMLInputElement>("#buscarIdServicio");
    const btnBuscar = document.querySelector<HTMLButtonElement>("#btnBuscarServicio");
    const btnMostrarTodos = document.querySelector<HTMLButtonElement>("#btnMostrarServicios");

    const cuerpoTabla = document.querySelector<HTMLTableSectionElement>("#cuerpoTablaServicios");

    let servicioId: number | null = null;

    btnNuevo?.addEventListener("click", () => {
        servicioId = null;

        formulario?.reset();

        if (formulario) formulario.hidden = false;

        if (titulo) titulo.textContent = "Registrar servicio";
        if (btnGuardar) btnGuardar.textContent = "Guardar servicio";
        if (mensaje) mensaje.textContent = "";
    });

    btnCancelar?.addEventListener("click", () => {
        formulario?.reset();

        if (formulario) formulario.hidden = true;

        servicioId = null;

        if (mensaje) mensaje.textContent = "";
    });

    formulario?.addEventListener("submit", async (event) => {
        event.preventDefault();

        const nombre = inputNombre?.value.trim() ?? "";
        const descripcion = inputDescripcion?.value.trim() ?? "";
        const precio = Number(inputPrecio?.value);

        if (!nombre || !descripcion || !inputPrecio?.value.trim()) {
            if (mensaje) mensaje.textContent = "Todos los campos son obligatorios.";
            return;
        }

        if (!Number.isFinite(precio) || precio <= 0) {
            if (mensaje) mensaje.textContent = "Ingresa un precio válido mayor que cero.";
            return;
        }

        const datosServicio = {
            nombre,
            descripcion,
            precio
        };

        try {
            if (servicioId === null) {
                await guardarServicio(datosServicio);
                alert("Servicio registrado correctamente.");
            } else {
                await actualizarServicio(servicioId, datosServicio);
                alert("Servicio actualizado correctamente.");
            }

            const contenido = document.querySelector<HTMLElement>("#contenido");

            if (contenido) {
                contenido.innerHTML = await serviciosView();
                configurarFormularioServicio();
            }

        } catch (error) {
            console.error(error);

            if (mensaje) {
                mensaje.textContent = error instanceof Error
                    ? error.message
                    : "No fue posible guardar el servicio.";
            }
        }
    });

    btnBuscar?.addEventListener("click", async () => {
        const id = Number(inputBuscar?.value);

        if (!id || id <= 0) {
            alert("Ingresa un ID válido.");
            return;
        }

        try {
            const servicio = await buscarServicioPorId(id);

            if (cuerpoTabla) {
                cuerpoTabla.innerHTML = `
                    <tr>
                        <td>${servicio.id}</td>
                        <td>${servicio.nombre}</td>
                        <td>${servicio.descripcion}</td>
                        <td>${servicio.precio.toLocaleString("es-CO", {
                            style: "currency",
                            currency: "COP",
                            maximumFractionDigits: 2
                        })}</td>
                        <td class="acciones-servicios">
                            <button
                                class="btn-editar-servicio"
                                data-id="${servicio.id}"
                            >
                                Editar
                            </button>

                            <button
                                class="btn-eliminar-servicio"
                                data-id="${servicio.id}"
                            >
                                Eliminar
                            </button>
                        </td>
                    </tr>
                `;
            }

        } catch (error) {
            alert(error instanceof Error
                ? error.message
                : "Error al buscar el servicio.");
        }
    });

    btnMostrarTodos?.addEventListener("click", async () => {
        const contenido = document.querySelector<HTMLElement>("#contenido");

        if (contenido) {
            contenido.innerHTML = await serviciosView();
            configurarFormularioServicio();
        }
    });

    cuerpoTabla?.addEventListener("click", async (event) => {

        const objetivo = event.target;

        if (!(objetivo instanceof HTMLElement)) return;

        const boton = objetivo.closest<HTMLButtonElement>(
            ".btn-editar-servicio, .btn-eliminar-servicio"
        );

        if (!boton) return;

        const id = Number(boton.dataset.id);
        const fila = boton.closest("tr");

        if (!fila) return;


        if (boton.classList.contains("btn-editar-servicio")) {

            const celdas = fila.querySelectorAll("td");

            servicioId = id;

            if (inputNombre) inputNombre.value = celdas[1].textContent ?? "";
            if (inputDescripcion) inputDescripcion.value = celdas[2].textContent ?? "";

            try {
                const servicio = await buscarServicioPorId(id);

                if (inputPrecio) inputPrecio.value = String(servicio.precio);

            } catch (error) {
                alert(error instanceof Error
                    ? error.message
                    : "No fue posible cargar el servicio.");
                return;
            }

            if (titulo) titulo.textContent = "Editar servicio";
            if (btnGuardar) btnGuardar.textContent = "Actualizar servicio";
            if (mensaje) mensaje.textContent = "";

            if (formulario) formulario.hidden = false;
        }

        if (boton.classList.contains("btn-eliminar-servicio")) {

            const confirmar = confirm(
                "¿Estás seguro de que deseas eliminar este servicio?"
            );

            if (!confirmar) return;

            try {
                await eliminarServicio(id);

                alert("Servicio eliminado correctamente.");

                const contenido = document.querySelector<HTMLElement>("#contenido");

                if (contenido) {
                    contenido.innerHTML = await serviciosView();
                    configurarFormularioServicio();
                }

            } catch (error) {
                alert(error instanceof Error
                    ? error.message
                    : "No fue posible eliminar el servicio.");
            }
        }
    });
}
