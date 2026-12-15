import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";
import { handleNodeRequest } from "./server/quiz-api.mjs";

function quizApiPlugin(): Plugin {
  const middleware = (
    req: Parameters<typeof handleNodeRequest>[0],
    res: Parameters<typeof handleNodeRequest>[1],
    next: () => void
  ) => {
    if (req.url?.startsWith("/api/")) {
      void handleNodeRequest(req, res);
      return;
    }
    if (req.url === "/preview" || req.url === "/preview/") {
      req.url = "/preview/index.html";
    }
    next();
  };

  return {
    name: "technova-quiz-api",
    configureServer(server) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), quizApiPlugin()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./", import.meta.url)),
    },
  },
});
