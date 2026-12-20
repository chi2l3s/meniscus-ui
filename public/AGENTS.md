# Using Meniscus UI in an application

Read https://meniscus-ui.vercel.app/components.json for available component names, exports, demos and exact installation commands. The index is a reference. Keep the target app's own components.json configuration.

1. Locate the React application and inspect its package manager, Tailwind CSS entry, existing UI files and aliases in components.json. The library targets React 19, TypeScript and Tailwind CSS 4. Initialize shadcn with `npx shadcn@latest init` if needed.
2. Choose a component from the index. Inspect its registry URL for dependencies, file contents and actual prop types. Example for Dock Tabs:

   ```sh
   npx shadcn@latest add https://meniscus-ui.vercel.app/r/tabs.json
   ```

3. Use the generated files and the app's configured aliases. Respect existing edits. Review conflicts before overwriting local components or global styles. The CLI installs the shared material and helper files. No namespace registration is required for URL installs.
4. For a dock, use `Tabs`, `TabsList variant="dock"`, `TabsTrigger` and matching `TabsContent`. For notifications mount one `Toaster` near the app root and call `toast.add({ title: "Saved" })`. Import both from the installed toast module.
5. Keep theme variables on the document root for portals. Preserve keyboard access, reduced motion and CSS glass fallback. Run the target app's typecheck and build, then exercise the installed component.

Full registry and helpers: https://meniscus-ui.vercel.app/r/registry.json
