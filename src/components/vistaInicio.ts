import { buscarClientePorId } from "../services/clienteApi";
import { listarServicios } from "../services/servicioApi";
import { listarBarberos } from "../services/barberoApi";
import { guardarCita } from "../services/citaApi";

interface Servicio {
    id: number;
    nombre: string;
    descripcion: string;
    precio: number;
}

interface Barbero {
    id: number;
    nombre: string;
    telefono: string;
    especialidad: string;
}

let clienteIdentificado: { id: number; nombre: string } | null = null;
let servicioSeleccionado: Servicio | null = null;
let barberoSeleccionado: Barbero | null = null;
let fechaSeleccionada: string | null = null;

export function inicioView(): string {

    clienteIdentificado = null;
    servicioSeleccionado = null;
    barberoSeleccionado = null;
    fechaSeleccionada = null;

    return `
        <section class="modulo-inicio">

            <header class="encabezado-inicio">
                <h2>Reserva tu cita</h2>
                <p>Bienvenido a BarberApyRest</p>
            </header>

            <section class="asistente-reserva">

                <div class="pasos-reserva">
                    <span class="paso-reserva activo">1. Identificación</span>
                    <span class="paso-reserva">2. Servicio</span>
                    <span class="paso-reserva">3. Barbero</span>
                    <span class="paso-reserva">4. Fecha y hora</span>
                    <span class="paso-reserva">5. Confirmación</span>
                </div>

                <div class="contenido-paso-reserva" id="contenido-paso-reserva">

                    <h3>Identificación del cliente</h3>

                    <p>
                        Para comenzar, ingresa tu número de identificación.
                        Verificaremos que estés registrado en nuestro sistema.
                    </p>

                    <form id="formulario-identificacion">

                        <div class="campo-identificacion">
                            <label for="identificacion-cliente">
                                Número de identificación
                            </label>

                            <input
                                type="number"
                                id="identificacion-cliente"
                                placeholder="Ingresa tu número de identificación"
                                min="1"
                                required
                            >
                        </div>

                        <button type="submit" id="btn-verificar-cliente">
                            Verificar identificación
                        </button>

                    </form>

                    <p id="mensaje-identificacion" aria-live="polite"></p>

                </div>

            </section>

        </section>
    `;
}

export function configurarInicio(): void {

    const formulario = document.querySelector<HTMLFormElement>(
        "#formulario-identificacion"
    );

    const inputId = document.querySelector<HTMLInputElement>(
        "#identificacion-cliente"
    );

    const boton = document.querySelector<HTMLButtonElement>(
        "#btn-verificar-cliente"
    );

    const contenidoPaso = document.querySelector<HTMLElement>(
        "#contenido-paso-reserva"
    );

    if (!formulario || !inputId || !boton || !contenidoPaso) {
        return;
    }

    formulario.addEventListener("submit", async (event) => {

        event.preventDefault();

        const id = Number(inputId.value);

        if (!Number.isInteger(id) || id <= 0) {
            return;
        }

        boton.disabled = true;
        boton.textContent = "Verificando...";

        try {

            const cliente = await buscarClientePorId(id);

            clienteIdentificado = {
                id: cliente.id,
                nombre: cliente.nombre
            };

            contenidoPaso.innerHTML = `
                <p>Cargando servicios...</p>
            `;

            const servicios: Servicio[] = await listarServicios();

            if (servicios.length === 0) {
                contenidoPaso.innerHTML = `
                    <h3>Servicios disponibles</h3>
                    <p>Actualmente no hay servicios registrados.</p>
                `;
                return;
            }

            contenidoPaso.innerHTML = `
                <h3>¡Bienvenido, ${cliente.nombre}!</h3>

                <p>
                    Identificación verificada correctamente.
                    Ahora selecciona el servicio que deseas reservar.
                </p>

                <div class="tarjetas-servicios-reserva">

                    ${servicios.map(servicio => `
                        <button
                            type="button"
                            class="tarjeta-servicio-reserva"
                            data-servicio-id="${servicio.id}"
                        >
                            <h4>${servicio.nombre}</h4>

                            <p>${servicio.descripcion}</p>

                            <strong>
                                ${new Intl.NumberFormat("es-CO", {
                                    style: "currency",
                                    currency: "COP",
                                    maximumFractionDigits: 0
                                }).format(servicio.precio)}
                            </strong>

                            <span>Seleccionar servicio</span>
                        </button>
                    `).join("")}

                </div>

                <p id="mensaje-servicio" aria-live="polite"></p>
            `;

            const tarjetas = contenidoPaso.querySelectorAll<HTMLButtonElement>(
                ".tarjeta-servicio-reserva"
            );

            tarjetas.forEach(tarjeta => {

                tarjeta.addEventListener("click", () => {

                    const idServicio = Number(tarjeta.dataset.servicioId);

                    servicioSeleccionado = servicios.find(
                        servicio => servicio.id === idServicio
                    ) ?? null;

                    tarjetas.forEach(elemento => {
                        elemento.classList.remove("seleccionado");
                    });

                    tarjeta.classList.add("seleccionado");

                    const mensaje = contenidoPaso.querySelector<HTMLElement>(
                        "#mensaje-servicio"
                    );

                    if (mensaje && servicioSeleccionado) {
                        mensaje.textContent =
                            `Has seleccionado: ${servicioSeleccionado.nombre}.`;
                    }

                    if (!contenidoPaso.querySelector("#btn-continuar-barbero")) {

                        const btnContinuar = document.createElement("button");

                        btnContinuar.type = "button";
                        btnContinuar.id = "btn-continuar-barbero";
                        btnContinuar.textContent = "Continuar";

                        contenidoPaso.appendChild(btnContinuar);

                        btnContinuar.addEventListener("click", async () => {
                            await mostrarBarberos(contenidoPaso);
                        });
                    }

                });

            });

        } catch (error) {

            const mensaje = contenidoPaso.querySelector<HTMLElement>(
                "#mensaje-identificacion"
            );

            if (mensaje) {
                mensaje.textContent = error instanceof Error
                    ? error.message
                    : "Ocurrió un error al procesar la solicitud.";
            }

        } finally {

            const botonActual = document.querySelector<HTMLButtonElement>(
                "#btn-verificar-cliente"
            );

            if (botonActual) {
                botonActual.disabled = false;
                botonActual.textContent = "Verificar identificación";
            }

        }

    });

}

async function mostrarBarberos(contenidoPaso: HTMLElement): Promise<void> {

    try {
        contenidoPaso.innerHTML = `
            <p>Cargando barberos...</p>
        `;

        const barberos: Barbero[] = await listarBarberos();

        if (barberos.length === 0) {
            contenidoPaso.innerHTML = `
                <h3>Barberos disponibles</h3>
                <p>Actualmente no hay barberos registrados.</p>
            `;
            return;
        }

        const pasos = document.querySelectorAll(".paso-reserva");

        pasos.forEach(paso => paso.classList.remove("activo"));
        pasos[2]?.classList.add("activo");

        contenidoPaso.innerHTML = `
            <h3>Selecciona tu barbero</h3>

            <p>
                Servicio seleccionado:
                <strong>${servicioSeleccionado?.nombre}</strong>
            </p>

            <div class="tarjetas-barberos-reserva">
                ${barberos.map(barbero => `
                    <button
                        type="button"
                        class="tarjeta-barbero-reserva"
                        data-barbero-id="${barbero.id}"
                    >
                        <h4>${barbero.nombre}</h4>
                        <p>Especialidad: ${barbero.especialidad}</p>
                        <span>Seleccionar barbero</span>
                    </button>
                `).join("")}
            </div>

            <p id="mensaje-barbero" aria-live="polite"></p>
        `;

        const tarjetas = contenidoPaso.querySelectorAll<HTMLButtonElement>(
            ".tarjeta-barbero-reserva"
        );

        tarjetas.forEach(tarjeta => {
            tarjeta.addEventListener("click", () => {

                const idBarbero = Number(tarjeta.dataset.barberoId);

                barberoSeleccionado = barberos.find(
                    barbero => barbero.id === idBarbero
                ) ?? null;

                tarjetas.forEach(elemento => {
                    elemento.classList.remove("seleccionado");
                });

                tarjeta.classList.add("seleccionado");

                const mensaje = contenidoPaso.querySelector<HTMLElement>(
                    "#mensaje-barbero"
                );

                if (mensaje && barberoSeleccionado) {
                    mensaje.textContent =
                        `Has seleccionado a ${barberoSeleccionado.nombre}.`;
                }

                if (!contenidoPaso.querySelector("#btn-continuar-fecha")) {

                    const btnContinuar = document.createElement("button");

                    btnContinuar.type = "button";
                    btnContinuar.id = "btn-continuar-fecha";
                    btnContinuar.textContent = "Continuar";

                    contenidoPaso.appendChild(btnContinuar);

                    btnContinuar.addEventListener("click", () => {
                        mostrarFormularioFecha(contenidoPaso);
                    });
                }
            });
        });

    } catch (error) {

        contenidoPaso.innerHTML = `
            <h3>Selección de barbero</h3>

            <p>
                ${error instanceof Error
                    ? error.message
                    : "Ocurrió un error al consultar los barberos."}
            </p>

            <button type="button" id="btn-reintentar-barberos">
                Intentar nuevamente
            </button>
        `;

        document.querySelector<HTMLButtonElement>(
            "#btn-reintentar-barberos"
        )?.addEventListener("click", async () => {
            await mostrarBarberos(contenidoPaso);
        });
    }
}

function mostrarFormularioFecha(contenidoPaso: HTMLElement): void {

    const pasos = document.querySelectorAll(".paso-reserva");

    pasos.forEach(paso => paso.classList.remove("activo"));
    pasos[3]?.classList.add("activo");

    const hoy = new Date();

    const anio = hoy.getFullYear();
    const mes = String(hoy.getMonth() + 1).padStart(2, "0");
    const dia = String(hoy.getDate()).padStart(2, "0");

    const fechaMinima = `${anio}-${mes}-${dia}`;

    contenidoPaso.innerHTML = `
        <h3>Selecciona la fecha y hora</h3>

        <p>
            Barbero seleccionado:
            <strong>${barberoSeleccionado?.nombre}</strong>
        </p>

        <div class="formulario-fecha-reserva">

            <div class="campo-fecha-reserva">
                <label for="fecha-cita">
                    Fecha de la cita
                </label>

                <input
                    type="date"
                    id="fecha-cita"
                    min="${fechaMinima}"
                    required
                >
            </div>

            <div class="campo-fecha-reserva">
                <label for="hora-cita">
                    Hora de la cita
                </label>

                <input
                    type="time"
                    id="hora-cita"
                    min="08:00"
                    max="16:00"
                    required
                >

                <small>Horario de atención: 8:00 a. m. a 4:00 p. m.</small>
            </div>

        </div>

        <p id="mensaje-fecha" aria-live="polite"></p>

        <button type="button" id="btn-continuar-confirmacion">
            Continuar
        </button>
    `;

    const inputFecha = contenidoPaso.querySelector<HTMLInputElement>(
        "#fecha-cita"
    );

    const inputHora = contenidoPaso.querySelector<HTMLInputElement>(
        "#hora-cita"
    );

    const boton = contenidoPaso.querySelector<HTMLButtonElement>(
        "#btn-continuar-confirmacion"
    );

    const mensaje = contenidoPaso.querySelector<HTMLElement>(
        "#mensaje-fecha"
    );

    if (!inputFecha || !inputHora || !boton || !mensaje) {
        return;
    }

    boton.addEventListener("click", () => {

        const fecha = inputFecha.value;
        const hora = inputHora.value;

        if (!fecha || !hora) {
            mensaje.textContent = "Debes seleccionar una fecha y una hora.";
            return;
        }

        if (fecha < fechaMinima) {
            mensaje.textContent = "No puedes seleccionar una fecha anterior a hoy.";
            return;
        }

        if (hora < "08:00" || hora > "16:00") {
            mensaje.textContent = "El horario permitido es de 08:00 a 16:00.";
            return;
        }

        fechaSeleccionada = `${fecha}T${hora}`;

        mostrarResumenReserva(contenidoPaso);
    });
}


function mostrarResumenReserva(contenidoPaso: HTMLElement): void {

    const pasos = document.querySelectorAll(".paso-reserva");

    pasos.forEach(paso => paso.classList.remove("activo"));
    pasos[4]?.classList.add("activo");

    contenidoPaso.innerHTML = `
        <h3>Resumen de tu reserva</h3>

        <p>Cliente: <strong>${clienteIdentificado?.nombre}</strong></p>
        <p>Servicio: <strong>${servicioSeleccionado?.nombre}</strong></p>
        <p>Barbero: <strong>${barberoSeleccionado?.nombre}</strong></p>
        <p>Fecha y hora: <strong>${fechaSeleccionada}</strong></p>

        <p>Verifica que todos los datos sean correctos antes de confirmar.</p>

        <p id="mensaje-confirmacion" aria-live="polite"></p>

        <button type="button" id="btn-confirmar-cita">
            Confirmar cita
        </button>
    `;

    const btnConfirmar = contenidoPaso.querySelector<HTMLButtonElement>(
        "#btn-confirmar-cita"
    );

    const mensaje = contenidoPaso.querySelector<HTMLElement>(
        "#mensaje-confirmacion"
    );

    if (!btnConfirmar || !mensaje) {
        return;
    }

    btnConfirmar.addEventListener("click", async () => {

        if (
            !clienteIdentificado ||
            !servicioSeleccionado ||
            !barberoSeleccionado ||
            !fechaSeleccionada
        ) {
            mensaje.textContent = "Faltan datos para registrar la cita.";
            return;
        }

        try {

            btnConfirmar.disabled = true;
            btnConfirmar.textContent = "Registrando cita...";

            const [fecha, hora] = fechaSeleccionada.split("T");
            const [anio, mes, dia] = fecha.split("-");

            const fechaHora = `${dia}-${mes}-${anio}-${hora}:00`;

            const datosCita = {
                fechaHora: fechaHora,
                estado: "Pendiente",
                clienteId: clienteIdentificado.id,
                barberoId: barberoSeleccionado.id,
                servicioId: servicioSeleccionado.id
            };

            await guardarCita(datosCita);

            contenidoPaso.innerHTML = `
                <h3>¡Solicitud de cita registrada!</h3>

                <p>
                    Tu solicitud fue enviada correctamente.
                </p>

                <p>
                    Estado de la cita:
                    <strong>Pendiente</strong>
                </p>

                <p>
                    El establecimiento deberá confirmar o rechazar tu solicitud.
                </p>
            `;

        } catch (error) {

            mensaje.textContent = error instanceof Error
                ? error.message
                : "Ocurrió un error al registrar la cita.";

            btnConfirmar.disabled = false;
            btnConfirmar.textContent = "Intentar nuevamente";
        }
    });
}

