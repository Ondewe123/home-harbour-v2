export async function addShoppingListItem(
    accessToken: string,
    taskListId: string = '@default',
    itemName: string,
    notes?: string
) {
    const url = `https://tasks.googleapis.com/tasks/v1/lists/${taskListId}/tasks`;

    const payload = {
        title: itemName,
        notes: notes || ''
    };

    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Google Tasks API Error: ${response.status} ${response.statusText} - ${errorText}`);
    }

    return await response.json();
}
