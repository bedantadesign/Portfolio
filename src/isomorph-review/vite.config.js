import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import tailwind from "@tailwindcss/vite"
import { viteSingleFile } from "vite-plugin-singlefile"
import path from "node:path"
// Phosphor ships six weights per icon; this prototype uses three.
const weights = { name: "phosphor-weights", enforce: "pre", transform(code, id) {
  if (!/phosphor-icons\/react\/dist\/defs\//.test(id)) return
  return code.replace(/\[\s*"(duotone|light|thin)",[\s\S]*?\n  \],?/g, "")
} }
export default defineConfig({
  plugins: [weights, react(), tailwind(), viteSingleFile()],
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "src") } },
})
