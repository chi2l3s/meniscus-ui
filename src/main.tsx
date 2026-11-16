import "@fontsource-variable/geist"
import "@fontsource-variable/geist-mono"
import "./theme.css"
import "./glass.css"
import "./components.css"
import "./site.css"
import { createRoot } from "react-dom/client"
import { App } from "./app"
import { TooltipProvider } from "@/components/ui/tooltip"

createRoot(document.getElementById("root")!).render(<TooltipProvider><App /></TooltipProvider>)
