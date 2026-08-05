export function formatChoice(
    value: number | undefined,
    choices: Readonly<Record<number, string>>,
) {
    if (value === undefined) return 'Not set';

    return choices[value]?.replace(/([a-z])([A-Z])/g, '$1 $2')
        ?? 'Unknown';
}