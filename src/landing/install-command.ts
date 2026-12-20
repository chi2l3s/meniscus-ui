export const registryOrigin = import.meta.env.VITE_REGISTRY_ORIGIN || "https://meniscus-ui.vercel.app"
export const installCommand = (name: string) => `npx shadcn@latest add ${registryOrigin}/r/${name}.json`
