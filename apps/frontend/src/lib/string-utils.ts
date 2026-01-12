export function toTitleCase(str: string): string {
    return str.replace(
        /\w\S*/g,
        (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
    );
}

export function formatSlug(slug: string): string {
    if (!slug) return "";
    // Replace hyphens with spaces and title case
    return toTitleCase(slug.replace(/-/g, " "));
}
