export const isStaticPreview = import.meta.env.VITE_GITHUB_PAGES === "true";

export function asset(path: string) {
  return `${import.meta.env.BASE_URL}${path.replace(/^\//, "")}`;
}
