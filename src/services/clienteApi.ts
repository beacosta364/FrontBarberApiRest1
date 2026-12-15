import type { Cliente } from "../interfaces/cliente";

const API_URL = "http://localhost:8080/api/clientes";

export async function listarClientes(): Promise<Cliente[]> {
    const respuesta = await fetch(API_URL);

    if (!respuesta.ok) {
        throw new Error(`Error HTTP: ${respuesta.status}`);
    }

    return await respuesta.json();
}

export async function guardarCliente(
    cliente: Omit<Cliente, "id">
): Promise<Cliente> {
    const respuesta = await fetch(API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(cliente)
    });

    if (!respuesta.ok) {
        const mensaje = await respuesta.text();
        throw new Error(mensaje || `Error HTTP: ${respuesta.status}`);
    }

    return await respuesta.json();
}


export async function actualizarCliente(
    id: number,
    cliente: Omit<Cliente, "id">
): Promise<Cliente> {
    const respuesta = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(cliente)
    });

    if (!respuesta.ok) {
        const mensaje = await respuesta.text();
        throw new Error(mensaje || `Error HTTP: ${respuesta.status}`);
    }

    return await respuesta.json();
}


export async function eliminarCliente(id: number): Promise<void> {
    const respuesta = await fetch(`${API_URL}/${id}`, {
        method: "DELETE"
    });

    if (!respuesta.ok) {
        throw new Error(`Error al eliminar el cliente. HTTP: ${respuesta.status}`);
    }
}


export async function buscarClientePorId(id: number): Promise<Cliente> {
    const respuesta = await fetch(`${API_URL}/${id}`);

    if (!respuesta.ok) {
        if (respuesta.status === 404) {
            throw new Error("No se encontró ningún cliente con ese ID.");
        }

        throw new Error(`Error HTTP: ${respuesta.status}`);
    }

    return await respuesta.json();
}
