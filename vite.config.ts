import { defineConfig, Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "fs";

/**
 * Some hosts ignore .htaccess, so deep links like /about would 404. After the build,
 * copy index.html into a folder for every page address so the host serves it directly.
 * (The admin save action in public/api/admin.php does the same for homes added later.)
 */
function staticRoutes(): Plugin {
  return {
    name: "static-route-copies",
    apply: "build",
    closeBundle() {
      const out = path.resolve(__dirname, "build");
      const index = path.join(out, "index.html");
      if (!existsSync(index)) return;

      const routes = ["admin", "about", "competition", "contact", "projects", "projects/custom", "projects/production"];
      const dir = path.resolve(__dirname, "src/content/projects");
      for (const file of readdirSync(dir)) {
        if (!file.endsWith(".md") || /TEMPLATE|README/i.test(file)) continue;
        const slug = readFileSync(path.join(dir, file), "utf8").match(/^slug:\s*"?([a-z0-9-]+)"?/m);
        routes.push(`projects/${slug ? slug[1] : file.replace(/\.md$/, "")}`);
      }
      for (const route of routes) {
        mkdirSync(path.join(out, route), { recursive: true });
        copyFileSync(index, path.join(out, route, "index.html"));
      }

      // public/api/sitemap.php builds the sitemap from this list plus the homes saved
      // in the dashboard (never the admin page).
      const isHome = (r: string) => r.startsWith("projects/") && !["projects/custom", "projects/production"].includes(r);
      const pages = ["", ...routes.filter((r) => r !== "admin" && !isHome(r))];
      const projects = routes.filter(isHome).map((r) => r.slice("projects/".length));
      mkdirSync(path.join(out, "api"), { recursive: true });
      writeFileSync(path.join(out, "api", "sitemap-routes.json"), JSON.stringify({ pages, projects }, null, 2));
    },
  };
}

export default defineConfig({
  plugins: [react(), staticRoutes()],
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
  build: {
    target: "esnext",
    outDir: "build",
  },
  server: {
    port: 3000,
  },
});
