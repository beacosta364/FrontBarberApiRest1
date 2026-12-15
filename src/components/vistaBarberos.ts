import {listarBarberos, guardarBarbero, actualizarBarbero, eliminarBarbero, buscarBarberoPorId} from "../services/barberoApi";

export async function barberosView(): Promise<string> {
    try {
        const barberos = await listarBarberos();

        return `
            <section class="modulo-barberos">

                <div class="encabezado-barberos">
                    <div>
                        <h2>Gestión de Barberos</h2>
                        <p>Administra los barberos registrados.</p>
                    </div>

                    <button id="btnNuevo" class="btn-nuevo-barbero">
                        + Nuevo barbero
                    </button>
                </div>

                <div class="busqueda-barberos">
                    <input
                        type="number"
                        id="buscarId"
                        placeholder="Buscar barbero por ID"
                        min="1"
                    >

                    <button class="btn-buscar-barbero" id="btnBuscar">
                        Buscar
                    </button>

                    <button class="btn-mostrar-barberos" id="btnMostrarTodos">
                        Mostrar todos
                    </button>
                </div>

                <form id="formularioBarbero" class="formulario-barbero" hidden>
                    <h3 id="tituloFormulario">Registrar barbero</h3>

                    <div class="campo-barbero">
                        <label for="nombre">Nombre completo</label>
                        <input type="text" id="nombre" name="nombre" required>
                    </div>

                    <div class="campo-barbero">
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

                    <div class="campo-barbero">
                        <label for="especialidad">Especialidad</label>
                        <input
                            type="text"
                            id="especialidad"
                            name="especialidad"
                            required
                        >
                    </div>

                    <p id="mensajeFormulario"></p>

                    <div class="acciones-formulario-barbero">
                        <button type="submit" id="btnGuardar">
                            Guardar barbero
                        </button>

                        <button type="button" id="btnCancelar">
                            Cancelar
                        </button>
                    </div>
                </form>

                <div class="tabla-barberos-contenedor">
                    <table class="tabla-barberos">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Nombre</th>
                                <th>Teléfono</th>
                                <th>Especialidad</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>

                        <tbody id="cuerpoTabla">
                            ${barberos.map(barbero => `
                                <tr>
                                    <td>${barbero.id}</td>
                                    <td>${barbero.nombre}</td>
                                    <td>${barbero.telefono}</td>
                                    <td>${barbero.especialidad}</td>
                                    <td class="acciones-barberos">
                                        <button
                                            class="btn-editar-barbero"
                                            data-id="${barbero.id}"
                                        >
                                            Editar
                                        </button>

                                        <button
                                            class="btn-eliminar-barbero"
                                            data-id="${barbero.id}"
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
        console.error("Error al cargar barberos:", error);

        return `
            <section class="modulo-barberos">
                <h2>Gestión de Barberos</h2>
                <p>No fue posible cargar los barberos. Verifica la conexión con el servidor.</p>
            </section>
        `;
    }
}


export function configurarFormularioBarbero(): void {

    const btnNuevo = document.querySelector<HTMLButtonElement>("#btnNuevo");
    const formulario = document.querySelector<HTMLFormElement>("#formularioBarbero");
    const btnCancelar = document.querySelector<HTMLButtonElement>("#btnCancelar");

    const titulo = document.querySelector<HTMLHeadingElement>("#tituloFormulario");
    const mensaje = document.querySelector<HTMLParagraphElement>("#mensajeFormulario");
    const btnGuardar = document.querySelector<HTMLButtonElement>("#btnGuardar");

    const inputNombre = document.querySelector<HTMLInputElement>("#nombre");
    const inputTelefono = document.querySelector<HTMLInputElement>("#telefono");
    const inputEspecialidad = document.querySelector<HTMLInputElement>("#especialidad");

    const inputBuscar = document.querySelector<HTMLInputElement>("#buscarId");
    const btnBuscar = document.querySelector<HTMLButtonElement>("#btnBuscar");
    const btnMostrarTodos = document.querySelector<HTMLButtonElement>("#btnMostrarTodos");

    const cuerpoTabla = document.querySelector<HTMLTableSectionElement>("#cuerpoTabla");

    let barberoId: number | null = null;

    inputTelefono?.addEventListener("input", () => {
        inputTelefono.value = inputTelefono.value.replace(/[^0-9]/g, "");
    });

    btnNuevo?.addEventListener("click", () => {
        barberoId = null;

        formulario?.reset();
        formulario!.hidden = false;

        if (titulo) titulo.textContent = "Registrar barbero";
        if (btnGuardar) btnGuardar.textContent = "Guardar barbero";
        if (mensaje) mensaje.textContent = "";
    });

    btnCancelar?.addEventListener("click", () => {
        formulario?.reset();
        formulario!.hidden = true;
        barberoId = null;
    });


    formulario?.addEventListener("submit", async (event) => {
        event.preventDefault();

        const nombre = inputNombre?.value.trim() ?? "";
        const telefono = inputTelefono?.value.trim() ?? "";
        const especialidad = inputEspecialidad?.value.trim() ?? "";

        if (!nombre || !telefono || !especialidad) {
            if (mensaje) mensaje.textContent = "Todos los campos son obligatorios.";
            return;
        }

        const datosBarbero = {
            nombre,
            telefono,
            especialidad
        };

        try {
            if (barberoId === null) {
                await guardarBarbero(datosBarbero);
                alert("Barbero registrado correctamente.");
            } else {
                await actualizarBarbero(barberoId, datosBarbero);
                alert("Barbero actualizado correctamente.");
            }

            const contenido = document.querySelector<HTMLElement>("#contenido");

            if (contenido) {
                contenido.innerHTML = await barberosView();
                configurarFormularioBarbero();
            }

        } catch (error) {
            console.error(error);

            if (mensaje) {
                mensaje.textContent = error instanceof Error
                    ? error.message
                    : "No fue posible guardar el barbero.";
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
            const barbero = await buscarBarberoPorId(id);

            if (cuerpoTabla) {
                    cuerpoTabla.innerHTML = `
                        <tr>
                            <td>${barbero.id}</td>
                            <td>${barbero.nombre}</td>
                            <td>${barbero.telefono}</td>
                            <td>${barbero.especialidad}</td>
                            <td class="acciones-barberos">
                                <button class="btn-editar-barbero" data-id="${barbero.id}">
                                    Editar
                                </button>

                                <button class="btn-eliminar-barbero" data-id="${barbero.id}">
                                    Eliminar
                                </button>
                            </td>
                        </tr>
                    `;
            }

        } catch (error) {
            alert(error instanceof Error ? error.message : "Error al buscar el barbero.");
        }
    });

    btnMostrarTodos?.addEventListener("click", async () => {
        const contenido = document.querySelector<HTMLElement>("#contenido");

        if (contenido) {
            contenido.innerHTML = await barberosView();
            configurarFormularioBarbero();
        }
    });

    cuerpoTabla?.addEventListener("click", async (event) => {

        const objetivo = event.target;

        if (!(objetivo instanceof HTMLElement)) return;

        const boton = objetivo.closest<HTMLButtonElement>(
            ".btn-editar-barbero, .btn-eliminar-barbero"
        );

        if (!boton) return;

        const id = Number(boton.dataset.id);
        const fila = boton.closest("tr");

        if (!fila) return;

        // Editar barbero
        if (boton.classList.contains("btn-editar-barbero")) {

            const celdas = fila.querySelectorAll("td");

            barberoId = id;

            if (inputNombre) inputNombre.value = celdas[1].textContent ?? "";
            if (inputTelefono) inputTelefono.value = celdas[2].textContent ?? "";
            if (inputEspecialidad) inputEspecialidad.value = celdas[3].textContent ?? "";

            if (titulo) titulo.textContent = "Editar barbero";
            if (btnGuardar) btnGuardar.textContent = "Actualizar barbero";
            if (mensaje) mensaje.textContent = "";

            if (formulario) formulario.hidden = false;
        }

        if (boton.classList.contains("btn-eliminar-barbero")) {

            const confirmar = confirm(
                "¿Estás seguro de que deseas eliminar este barbero?"
            );

            if (!confirmar) return;

            try {
                await eliminarBarbero(id);

                const contenido = document.querySelector<HTMLElement>("#contenido");

                if (contenido) {
                    contenido.innerHTML = await barberosView();
                    configurarFormularioBarbero();
                }

            } catch (error) {
                alert(error instanceof Error ? error.message : "No fue posible eliminar el barbero.");
            }
        }
    });
}
