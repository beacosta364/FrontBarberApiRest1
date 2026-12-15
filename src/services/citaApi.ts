import type { Cita } from "../interfaces/cita";

const API_URL = "http://localhost:8080/api/citas";

export async function listarCitas(): Promise<Cita[]> {
    const respuesta = await fetch(API_URL);

    if (!respuesta.ok) {
        throw new Error("Error al consultar las citas");
    }

    return await respuesta.json();
}

export async function buscarCitaPorId(id: number): Promise<Cita> {
    const respuesta = await fetch(`${API_URL}/${id}`);

    if (!respuesta.ok) {
        throw new Error("No se encontró la cita");
    }

    return await respuesta.json();
}

export async function guardarCita(
    cita: Omit<Cita, "id">
): Promise<Cita> {

    const respuesta = await fetch(API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(cita)
    });

    if (!respuesta.ok) {
        throw new Error(await respuesta.text());
    }

    return await respuesta.json();
}

export async function actualizarCita(
    id: number,
    cita: Omit<Cita, "id">
): Promise<Cita> {

    const respuesta = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(cita)
    });

    if (!respuesta.ok) {
        throw new Error(await respuesta.text());
    }

    return await respuesta.json();
}

export async function eliminarCita(id: number): Promise<void> {
    const respuesta = await fetch(`${API_URL}/${id}`, {
        method: "DELETE"
    });

    if (!respuesta.ok) {
        throw new Error("Error al eliminar la cita");
    }
}
