import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import tailwind from "@tailwindcss/vite"
import { viteSingleFile } from "vite-plugin-singlefile"
import path from "path"
export default defineConfig({ plugins:[react(),tailwind(),viteSingleFile()], resolve:{alias:{"@":path.resolve(__dirname,"src")}}, build:{assetsInlineLimit:100000000} })
