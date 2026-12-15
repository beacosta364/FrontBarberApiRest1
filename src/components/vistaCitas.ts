import {listarCitas,guardarCita,actualizarCita,eliminarCita,buscarCitaPorId} from "../services/citaApi";
import { listarClientes } from "../services/clienteApi";
import { listarBarberos } from "../services/barberoApi";
import { listarServicios } from "../services/servicioApi";
import type { Cita } from "../interfaces/cita";

export async function citasView(): Promise<string> {

    try {
        // const citas = await listarCitas();
        const [citas, clientes, barberos, servicios] = await Promise.all([
            listarCitas(),
            listarClientes(),
            listarBarberos(),
            listarServicios()
        ]);

        return `
            <section class="modulo-citas">

                <div class="encabezado-citas">
                    <div>
                        <h2>Gestión de Citas</h2>
                        <p>Administra las citas registradas.</p>
                    </div>

                    <button id="btnNuevaCita" class="btn-nueva-cita">
                        + Nueva cita
                    </button>
                </div>

                <div class="busqueda-citas">

                    <input
                        type="text"
                        id="buscarIdCita"
                        placeholder="Buscar por ID, estado o cliente"
                    >

                    <button class="btn-buscar-cita" id="btnBuscarCita">
                        Buscar
                    </button>

                    <button class="btn-mostrar-citas" id="btnMostrarTodasCitas">
                        Mostrar todas
                    </button>

                </div>

                <form id="formularioCita" class="formulario-cita" hidden>

                    <h3 id="tituloFormularioCita">Registrar cita</h3>

                    <div class="campo-cita">
                        <label for="fechaHoraCita">Fecha y hora</label>

                        <input
                            type="datetime-local"
                            id="fechaHoraCita"
                            required
                        >
                    </div>

                    <div class="campo-cita">
                        <label for="estadoCita">Estado</label>

                        <select id="estadoCita" required>
                            <option value="pendiente">Pendiente</option>
                            <option value="confirmada">Confirmada</option>
                            <option value="rechazada">Rechazada</option>
                            <option value="finalizada">Finalizada</option>
                            <option value="cancelada">Cancelada</option>
                        </select>
                    </div>

                    <div class="campo-cita">
                        <label for="clienteIdCita">ID del cliente</label>

                        <input
                            type="number"
                            id="clienteIdCita"
                            min="1"
                            required
                        >
                    </div>

                    <div class="campo-cita">
                        <label for="barberoIdCita">ID del barbero</label>

                        <input
                            type="number"
                            id="barberoIdCita"
                            min="1"
                            required
                        >
                    </div>

                    <div class="campo-cita">
                        <label for="servicioIdCita">ID del servicio</label>

                        <input
                            type="number"
                            id="servicioIdCita"
                            min="1"
                            required
                        >
                    </div>

                    <p id="mensajeFormularioCita"></p>

                    <div class="acciones-formulario-cita">

                        <button type="submit" id="btnGuardarCita">
                            Guardar cita
                        </button>

                        <button type="button" id="btnCancelarCita">
                            Cancelar
                        </button>

                    </div>

                </form>

                <div class="tabla-citas-contenedor">

                    <table class="tabla-citas">

                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Fecha y hora</th>
                                <th>Estado</th>
                                <th>Cliente</th>
                                <th>Barbero</th>
                                <th>Servicio</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>

                        <tbody id="cuerpoTablaCitas">

                            ${citas.map(cita => `
                                <tr>
                                    <td>${cita.id}</td>
                                    <td>${formatearFecha(cita.fechaHora)}</td>
                                    <td>${capitalizarEstado(cita.estado)}</td>
                                    <td>
                                        ${clientes.find(cliente => cliente.id === cita.clienteId)?.nombre ?? "No encontrado"}
                                    </td>

                                    <td>
                                        ${barberos.find(barbero => barbero.id === cita.barberoId)?.nombre ?? "No encontrado"}
                                    </td>

                                    <td>
                                        ${servicios.find(servicio => servicio.id === cita.servicioId)?.nombre ?? "No encontrado"}
                                    </td>

                                    <td class="acciones-citas">

                                        <button
                                            class="btn-editar-cita"
                                            data-id="${cita.id}"
                                        >
                                            Editar
                                        </button>

                                        <button
                                            class="btn-eliminar-cita"
                                            data-id="${cita.id}"
                                        >
                                            Eliminar
                                        </button>

                                    </td>
                                </tr>
                            `).join("")}

                            ${citas.length === 0 ? `
                                <tr>
                                    <td colspan="7">No hay citas registradas.</td>
                                </tr>
                            ` : ""}

                        </tbody>

                    </table>

                </div>

            </section>
        `;

    } catch (error) {

        console.error("Error al cargar citas:", error);

        return `
            <section class="modulo-citas">
                <h2>Gestión de Citas</h2>
                <p>No fue posible cargar las citas. Verifica la conexión con el servidor.</p>
            </section>
        `;
    }
}


// Convertir fecha del backend para mostrarla en la tabla
function formatearFecha(fecha: string): string {

    const [dia, mes, anio, hora] = fecha.split("-");

    if (!dia || !mes || !anio || !hora) {
        return fecha;
    }

    return `${dia}/${mes}/${anio} ${hora}`;
}

// Convertir fecha del backend al formato del input datetime-local
function convertirFechaParaFormulario(fecha: string): string {

    const [dia, mes, anio, hora] = fecha.split("-");

    if (!dia || !mes || !anio || !hora) {
        return "";
    }

    return `${anio}-${mes}-${dia}T${hora.substring(0, 5)}`;
}

// Convertir fecha del formulario al formato que espera el backend
function convertirFechaParaBackend(fecha: string): string {

    const [fechaParte, horaParte] = fecha.split("T");

    if (!fechaParte || !horaParte) {
        throw new Error("La fecha seleccionada no es válida.");
    }

    const [anio, mes, dia] = fechaParte.split("-");

    return `${dia}-${mes}-${anio}-${horaParte}:00`;
}

// Mostrar estado con inicial mayúscula
function capitalizarEstado(estado: string): string {
    return estado.charAt(0).toUpperCase() + estado.slice(1).toLowerCase();
}

export function configurarFormularioCita(): void {

    const btnNuevo = document.querySelector<HTMLButtonElement>("#btnNuevaCita");

    const formulario = document.querySelector<HTMLFormElement>("#formularioCita");

    const btnCancelar = document.querySelector<HTMLButtonElement>("#btnCancelarCita");

    const titulo = document.querySelector<HTMLHeadingElement>("#tituloFormularioCita");

    const mensaje = document.querySelector<HTMLParagraphElement>("#mensajeFormularioCita");

    const btnGuardar = document.querySelector<HTMLButtonElement>("#btnGuardarCita");

    const inputFechaHora = document.querySelector<HTMLInputElement>("#fechaHoraCita");
    const inputEstado = document.querySelector<HTMLSelectElement>("#estadoCita");

    const inputCliente = document.querySelector<HTMLInputElement>("#clienteIdCita");
    const inputBarbero = document.querySelector<HTMLInputElement>("#barberoIdCita");
    const inputServicio = document.querySelector<HTMLInputElement>("#servicioIdCita");

    const inputBuscar = document.querySelector<HTMLInputElement>("#buscarIdCita");

    const btnBuscar = document.querySelector<HTMLButtonElement>("#btnBuscarCita");

    const btnMostrarTodas = document.querySelector<HTMLButtonElement>("#btnMostrarTodasCitas");

    const cuerpoTabla = document.querySelector<HTMLTableSectionElement>("#cuerpoTablaCitas");

    let citaId: number | null = null;

    // Mostrar formulario para registrar una nueva cita
    btnNuevo?.addEventListener("click", () => {

        citaId = null;

        formulario?.reset();

        if (formulario) formulario.hidden = false;

        if (titulo) titulo.textContent = "Registrar cita";

        if (btnGuardar) btnGuardar.textContent = "Guardar cita";

        if (inputEstado) inputEstado.value = "pendiente";

        if (mensaje) mensaje.textContent = "";
    });

    // Cancelar formulario
    btnCancelar?.addEventListener("click", () => {

        formulario?.reset();

        if (formulario) formulario.hidden = true;

        citaId = null;
    });

    // Registrar o actualizar cita
    formulario?.addEventListener("submit", async (event) => {

        event.preventDefault();

        const fechaHora = inputFechaHora?.value ?? "";
        const estado = inputEstado?.value ?? "";

        const clienteId = Number(inputCliente?.value);
        const barberoId = Number(inputBarbero?.value);
        const servicioId = Number(inputServicio?.value);

        if (!fechaHora || !clienteId || !barberoId || !servicioId) {

            if (mensaje) {
                mensaje.textContent = "Todos los campos son obligatorios.";
            }

            return;
        }

        const datosCita = {
            fechaHora: convertirFechaParaBackend(fechaHora),
            estado,
            clienteId,
            barberoId,
            servicioId
        };

        try {

            if (citaId === null) {

                // Registrar cita
                await guardarCita(datosCita);

                alert("Cita registrada correctamente.");

            } else {

                // Actualizar cita
                await actualizarCita(citaId, datosCita);

                alert("Cita actualizada correctamente.");
            }

            const contenido = document.querySelector<HTMLElement>("#contenido");

            if (contenido) {
                contenido.innerHTML = await citasView();
                configurarFormularioCita();
            }

        } catch (error) {

            console.error(error);

            if (mensaje) {
                mensaje.textContent = error instanceof Error
                    ? error.message
                    : "No fue posible guardar la cita.";
            }
        }
    });


    // Buscar cita por ID o Estado
    btnBuscar?.addEventListener("click", async () => {

        const termino = inputBuscar?.value.trim().toLowerCase() ?? "";

        if (!termino) {
            alert("Ingresa un ID o estado para buscar.");
            return;
        }

        
        try {

            let resultados: Cita[] = [];

            // Obtener clientes y barberos antes de filtrar
            const [clientes, barberos] = await Promise.all([
                listarClientes(),
                listarBarberos()
            ]);

            // Buscar por ID, Estado o nombre del Cliente
            if (/^\d+$/.test(termino)) {

                const cita = await buscarCitaPorId(Number(termino));
                resultados = [cita];

            } else {

                const citas = await listarCitas();
                resultados = citas.filter(cita => {
                    const nombreCliente = clientes.find(
                        cliente => cliente.id === cita.clienteId
                    )?.nombre.toLowerCase() ?? "";

                    const nombreBarbero = barberos.find(
                        barbero => barbero.id === cita.barberoId
                    )?.nombre.toLowerCase() ?? "";

                    return (
                        cita.estado.toLowerCase().includes(termino) ||
                        nombreCliente.includes(termino) ||
                        nombreBarbero.includes(termino)
                    );
                });
            }

            const servicios = await listarServicios();

            if (cuerpoTabla) {

                if (resultados.length === 0) {
                    cuerpoTabla.innerHTML = `
                        <tr>
                            <td colspan="7">No se encontró la cita.</td>
                        </tr>
                    `;
                    return;
                }

                cuerpoTabla.innerHTML = resultados.map(cita => {

                    const nombreCliente = clientes.find(
                        cliente => cliente.id === cita.clienteId
                    )?.nombre ?? "No encontrado";

                    const nombreBarbero = barberos.find(
                        barbero => barbero.id === cita.barberoId
                    )?.nombre ?? "No encontrado";

                    const nombreServicio = servicios.find(
                        servicio => servicio.id === cita.servicioId
                    )?.nombre ?? "No encontrado";

                    return `
                        <tr>
                            <td>${cita.id}</td>
                            <td>${formatearFecha(cita.fechaHora)}</td>
                            <td>${capitalizarEstado(cita.estado)}</td>
                            <td>${nombreCliente}</td>
                            <td>${nombreBarbero}</td>
                            <td>${nombreServicio}</td>

                            <td class="acciones-citas">
                                <button class="btn-editar-cita" data-id="${cita.id}">
                                    Editar
                                </button>

                                <button class="btn-eliminar-cita" data-id="${cita.id}">
                                    Eliminar
                                </button>
                            </td>
                        </tr>
                    `;
                }).join("");
            }

        } catch (error) {

            alert(
                error instanceof Error
                    ? error.message
                    : "Error al buscar las citas."
            );
        }
        });



    // Mostrar todas las citas
    btnMostrarTodas?.addEventListener("click", async () => {

        const contenido = document.querySelector<HTMLElement>("#contenido");

        if (contenido) {
            contenido.innerHTML = await citasView();
            configurarFormularioCita();
        }
    });


    // Delegación de eventos para Editar y Eliminar
    cuerpoTabla?.addEventListener("click", async (event) => {

        const objetivo = event.target;

        if (!(objetivo instanceof HTMLElement)) return;

        const boton = objetivo.closest<HTMLButtonElement>(
            ".btn-editar-cita, .btn-eliminar-cita"
        );

        if (!boton) return;

        const id = Number(boton.dataset.id);

        if (!id) return;


        // Editar cita
        if (boton.classList.contains("btn-editar-cita")) {

            try {

                const cita: Cita = await buscarCitaPorId(id);

                citaId = cita.id;

                if (inputFechaHora) {
                    inputFechaHora.value = convertirFechaParaFormulario(cita.fechaHora);
                }

                if (inputEstado) {
                    inputEstado.value = cita.estado.toLowerCase();
                }

                if (inputCliente) inputCliente.value = String(cita.clienteId);

                if (inputBarbero) inputBarbero.value = String(cita.barberoId);

                if (inputServicio) inputServicio.value = String(cita.servicioId);

                if (titulo) titulo.textContent = "Editar cita";

                if (btnGuardar) btnGuardar.textContent = "Actualizar cita";

                if (mensaje) mensaje.textContent = "";

                if (formulario) formulario.hidden = false;

            } catch (error) {

                alert(
                    error instanceof Error
                        ? error.message
                        : "No fue posible consultar la cita."
                );
            }
        }


        // Eliminar cita
        if (boton.classList.contains("btn-eliminar-cita")) {

            const confirmar = confirm(
                "¿Estás seguro de que deseas eliminar esta cita?"
            );

            if (!confirmar) return;

            try {

                await eliminarCita(id);

                const contenido = document.querySelector<HTMLElement>("#contenido");

                if (contenido) {
                    contenido.innerHTML = await citasView();
                    configurarFormularioCita();
                }

            } catch (error) {

                alert(
                    error instanceof Error
                        ? error.message
                        : "No fue posible eliminar la cita."
                );
            }
        }
    });
}