export function isCommentOpenByOccurrences(occurrences, now = new Date()) {
    if (!Array.isArray(occurrences) || occurrences.length === 0) return false;

    return occurrences.some((occ) => {
        if (!occ?.comment_open_start || !occ?.comment_open_end) return false;
        const start = new Date(occ.comment_open_start);
        const end = new Date(occ.comment_open_end);
        return start <= now && now < end;
    });
}