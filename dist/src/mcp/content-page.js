// Offsets refer to the original UTF-16 string. A complete table, list paragraph,
// fenced example or diagram may exceed the soft page budget.
export function contentPage(source, offset, budget) {
    const boundaries = [0];
    let fence = '', pos = 0;
    for (const line of source.match(/[^\n]*\n|[^\n]+$/g) ?? []) {
        const marker = line.trimStart().match(/^(~{3,}|[\x60]{3,})/)?.[1];
        if (marker && (!fence || marker === fence))
            fence = fence ? '' : marker;
        pos += line.length;
        if (!fence && !line.trim())
            boundaries.push(pos);
    }
    if (boundaries.at(-1) !== source.length)
        boundaries.push(source.length);
    const start = [...boundaries].reverse().find((n) => n <= offset) ?? 0;
    const end = [...boundaries].reverse().find((n) => n <= start + budget && n > start) ??
        boundaries.find((n) => n > start) ??
        source.length;
    return { text: source.slice(start, end), next: end, remaining: source.length - end };
}
