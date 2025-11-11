import mockPlaces from '../../api/mockPlaces';

const simulateDelay = (ms = 150) => new Promise((resolve) => setTimeout(resolve, ms));

export async function fetchPlaces({ delay = 150 } = {}) {
    await simulateDelay(delay);
    return mockPlaces.slice();
}

export async function fetchPlaceById(id, { delay = 150 } = {}) {
    await simulateDelay(delay);
    return mockPlaces.find((p) => p.id === id) || null;
}

export async function searchPlaces(query, { delay = 120 } = {}) {
    await simulateDelay(delay);
    if (!query) return mockPlaces.slice();
    const q = String(query).toLowerCase();
    return mockPlaces.filter(
        (p) =>
            (p.name && p.name.toLowerCase().includes(q)) ||
            (p.address && p.address.toLowerCase().includes(q)) ||
            (p.description && p.description.toLowerCase().includes(q))
    );
}