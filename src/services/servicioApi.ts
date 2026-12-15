import type { Servicio } from "../interfaces/servicio";

const API_URL = "http://localhost:8080/api/servicios";

export async function listarServicios(): Promise<Servicio[]> {
    const respuesta = await fetch(API_URL);

    if (!respuesta.ok) {
        throw new Error(`Error HTTP: ${respuesta.status}`);
    }

    return await respuesta.json();
}

export async function guardarServicio(
    servicio: Omit<Servicio, "id">
): Promise<Servicio> {

    const respuesta = await fetch(API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(servicio)
    });

    if (!respuesta.ok) {
        const mensaje = await respuesta.text();
        throw new Error(mensaje || `Error HTTP: ${respuesta.status}`);
    }

    return await respuesta.json();
}

export async function actualizarServicio(
    id: number,
    servicio: Omit<Servicio, "id">
): Promise<Servicio> {

    const respuesta = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(servicio)
    });

    if (!respuesta.ok) {
        const mensaje = await respuesta.text();
        throw new Error(mensaje || `Error HTTP: ${respuesta.status}`);
    }

    return await respuesta.json();
}

export async function eliminarServicio(id: number): Promise<void> {

    const respuesta = await fetch(`${API_URL}/${id}`, {
        method: "DELETE"
    });

    if (!respuesta.ok) {
        throw new Error(
            `Error al eliminar el servicio. HTTP: ${respuesta.status}`
        );
    }
}

export async function buscarServicioPorId(id: number): Promise<Servicio> {

    const respuesta = await fetch(`${API_URL}/${id}`);

    if (!respuesta.ok) {
        if (respuesta.status === 404) {
            throw new Error("No se encontró ningún servicio con ese ID.");
        }

        throw new Error(`Error HTTP: ${respuesta.status}`);
    }

    return await respuesta.json();
}
