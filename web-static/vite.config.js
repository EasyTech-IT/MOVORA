import { readdirSync } from "node:fs";
import { relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, loadEnv } from "vite";

const root = fileURLToPath(new URL(".", import.meta.url));
const ignoredDirectories = new Set(["node_modules", "dist", "public", "src", "scripts", "tests", "e2e", "test-results"]);

function htmlInputs(directory = root, inputs = {}) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) {
      if (!ignoredDirectories.has(entry.name) && !entry.name.startsWith(".")) htmlInputs(path, inputs);
    } else if (entry.name.endsWith(".html")) {
      inputs[relative(root, path).replace(/\\/g, "/").replace(/\.html$/, "") || "index"] = path;
    }
  }
  return inputs;
}

export default defineConfig(({ mode }) => {
  const localEnv = loadEnv(mode, root, "VITE_");
  const repositoryEnv = loadEnv(mode, resolve(root, ".."), "NEXT_PUBLIC_");

  return {
    base: "./",
    plugins: [
      {
        // 404.html wird auf beliebiger Pfadtiefe ausgeliefert, daher absolute statt relative Asset-Pfade.
        name: "absolute-404-assets",
        enforce: "post",
        transformIndexHtml: {
          order: "post",
          handler: (html, context) => (context.filename?.endsWith("404.html") ? html.replace(/(href|src)="(?:\.\/|(?:\.\.\/)+)/g, '$1="/') : html),
        },
      },
    ],
    css: {
      postcss: { plugins: [] },
    },
    define: {
      "import.meta.env.VITE_SUPABASE_URL": JSON.stringify(
        localEnv.VITE_SUPABASE_URL || repositoryEnv.NEXT_PUBLIC_SUPABASE_URL || "",
      ),
      "import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY": JSON.stringify(
        localEnv.VITE_SUPABASE_PUBLISHABLE_KEY || repositoryEnv.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "",
      ),
    },
    build: {
      rollupOptions: { input: htmlInputs() },
    },
  };
});
