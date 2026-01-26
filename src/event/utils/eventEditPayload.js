export function parseTagsInput(tagInput) {
    const tagList = [];
    const rawParts = (tagInput || "").split(/[,，]/);
    rawParts.forEach((part) => {
        const trimmed = (part || "").trim();
        if (!trimmed) return;
        const normalized = trimmed.startsWith("#") ? trimmed.slice(1).trim() : trimmed;
        if (!normalized) return;
        if (tagList.includes(normalized)) return;
        tagList.push(normalized);
    });
    return tagList;
}

export function buildEventUpdatePayload({
    title,
    finalMarkdown,
    isPublished,
    tagInput,
    venueMapPayloadFields,
}) {
    return {
        title,
        body_markdown: finalMarkdown,
        is_published: isPublished,
        tags_input: parseTagsInput(tagInput),
        ...(venueMapPayloadFields || {}),
    };
}
