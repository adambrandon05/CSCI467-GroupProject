async function getAllParts() {
    const response = await fetch(
        'https://students.cs.niu.edu/~z1880434/csci467-legacy-api/csci467-legacy-api/get_all_parts.php'
    );

    if (!response.ok) {
        throw new Error('Failed to retrieve parts');
    }

    return response.json();
}

async function getPartByNumber(number) {
    const response = await fetch(
        `https://students.cs.niu.edu/~z1880434/csci467-legacy-api/csci467-legacy-api/get_part_by_number.php?number=${number}`
    );

    if (response.status === 404) {
        return null;
    }

    if (!response.ok) {
        throw new Error('Failed to retrieve part');
    }

    return response.json();
}

module.exports = { getAllParts, getPartByNumber };