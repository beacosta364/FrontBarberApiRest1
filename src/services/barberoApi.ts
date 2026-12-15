import type { Barbero } from "../interfaces/barbero";

const API_URL = "http://localhost:8080/api/barberos";

export async function listarBarberos(): Promise<Barbero[]> {
    const respuesta = await fetch(API_URL);

    if (!respuesta.ok) {
        throw new Error(`Error HTTP: ${respuesta.status}`);
    }

    return await respuesta.json();
}

export async function guardarBarbero(
    barbero: Omit<Barbero, "id">
): Promise<Barbero> {
    const respuesta = await fetch(API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(barbero)
    });

    if (!respuesta.ok) {
        const mensaje = await respuesta.text();
        throw new Error(mensaje || `Error HTTP: ${respuesta.status}`);
    }

    return await respuesta.json();
}

export async function actualizarBarbero(
    id: number,
    barbero: Omit<Barbero, "id">
): Promise<Barbero> {
    const respuesta = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(barbero)
    });

    if (!respuesta.ok) {
        const mensaje = await respuesta.text();
        throw new Error(mensaje || `Error HTTP: ${respuesta.status}`);
    }

    return await respuesta.json();
}

export async function eliminarBarbero(id: number): Promise<void> {
    const respuesta = await fetch(`${API_URL}/${id}`, {
        method: "DELETE"
    });

    if (!respuesta.ok) {
        throw new Error(`Error al eliminar el barbero. HTTP: ${respuesta.status}`);
    }
}

export async function buscarBarberoPorId(id: number): Promise<Barbero> {
    const respuesta = await fetch(`${API_URL}/${id}`);

    if (!respuesta.ok) {
        if (respuesta.status === 404) {
            throw new Error("No se encontró ningún barbero con ese ID.");
        }

        throw new Error(`Error HTTP: ${respuesta.status}`);
    }

    return await respuesta.json();
}
