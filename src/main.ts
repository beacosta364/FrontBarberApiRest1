import { inicioView, configurarInicio } from './components/vistaInicio';
import { clientesView,configurarFormularioCliente } from './components/vistaClientes';
import { barberosView,configurarFormularioBarbero} from "./components/vistaBarberos";
import { serviciosView, configurarFormularioServicio} from "./components/vistaServicios";
import { citasView, configurarFormularioCita } from "./components/vistaCitas";
import './style.css'

const app = document.querySelector<HTMLDivElement>("#app");

if (app) {
    app.innerHTML = `
        <header>
            <h1>BarberApyRest</h1>
            <p>Sistema de gestión</p>
        </header>

        <nav>
            <a href="#" data-section="inicio">Inicio</a>
            <a href="#" data-section="clientes">Clientes</a>
            <a href="#" data-section="barberos">Barberos</a>
            <a href="#" data-section="citas">Citas</a>
            <a href="#" data-section="servicios">Servicios</a>
        </nav>

        <main id="contenido"></main>

        <footer>
            <p>© 2026 BarberApyRest</p>
        </footer>
    `;

    const contenido = document.querySelector<HTMLElement>("#contenido");
    const enlaces = document.querySelectorAll<HTMLAnchorElement>("[data-section]");

    async function cambiarSeccion(seccion: string, enlaceSeleccionado?: HTMLAnchorElement) {

        enlaces.forEach(enlace => {
            enlace.classList.remove("activo");
        });

        enlaceSeleccionado?.classList.add("activo");

        if (contenido) {
            
        if (seccion === "inicio") {
            contenido.innerHTML = inicioView();
            configurarInicio();
        }else if (seccion === "clientes") {
            contenido.innerHTML = "<p>Cargando clientes...</p>";
            contenido.innerHTML = await clientesView();
            configurarFormularioCliente();

        } else if (seccion === "barberos") {
            contenido.innerHTML = "<p>Cargando barberos...</p>";
            contenido.innerHTML = await barberosView();
            configurarFormularioBarbero();

        } else if (seccion === "servicios") {
            contenido.innerHTML = "<p>Cargando servicios...</p>";
            contenido.innerHTML = await serviciosView();
            configurarFormularioServicio();
        }
        else if (seccion === "citas") {
            contenido.innerHTML = "<p>Cargando citas...</p>";
            contenido.innerHTML = await citasView();
            configurarFormularioCita();
        }
        }
    }

    enlaces.forEach(enlace => {
        enlace.addEventListener("click", (event) => {
            event.preventDefault();

            const seccion = enlace.dataset.section;

            if (seccion) {
                cambiarSeccion(seccion, enlace);
            }
        });
    });

    const inicio = document.querySelector<HTMLAnchorElement>('[data-section="inicio"]');

    cambiarSeccion("inicio", inicio ?? undefined);
}
