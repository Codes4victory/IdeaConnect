// server/index.ts
import express2 from "express";

// server/routes.ts
import { createServer } from "http";

// server/storage.ts
import { randomUUID } from "crypto";
var MemStorage = class {
  posts;
  constructor() {
    this.posts = /* @__PURE__ */ new Map();
    const samplePosts = [
      {
        id: "1",
        type: "offer",
        title: "Revolution\xE4res Solaranlagen-Reinigungssystem",
        description: "Ich habe ein automatisiertes Reinigungssystem f\xFCr Solaranlagen entwickelt, das die Effizienz um 23% steigert. Suche Fertigungspartner oder Investoren, die an nachhaltigen Energiel\xF6sungen interessiert sind.",
        authorName: "Michael Schmidt",
        postalCode: "10115",
        tags: "CleanTech, Solar, Innovation",
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1e3)
        // vor 2 Stunden
      },
      {
        id: "2",
        type: "question",
        title: "Ben\xF6tige Rat zur Wasserdichtung von Elektronik f\xFCr maritime Anwendungen",
        description: "Ich entwickle ein Navigationsger\xE4t f\xFCr Boote und ben\xF6tige Empfehlungen f\xFCr wasserdichte L\xF6sungen, die Salzwasserexposition widerstehen k\xF6nnen. Gibt es hier Experten f\xFCr Schiffselektronik?",
        authorName: "Sarah M\xFCller",
        postalCode: "20095",
        tags: "Elektronik, Marine, Wasserdichtung",
        createdAt: new Date(Date.now() - 4 * 60 * 60 * 1e3)
        // vor 4 Stunden
      },
      {
        id: "3",
        type: "job",
        title: "Suche 3D-Druck-Spezialisten f\xFCr individuelle M\xF6belprototypen",
        description: "Designstudio sucht erfahrenen 3D-Druck-Spezialisten zur Erstellung von Prototypen f\xFCr modulare M\xF6bellinie. Erfahrung mit gro\xDFformatigem Druck und verschiedenen Materialien erforderlich. Projektdauer: 3-4 Monate.",
        authorName: "Emma Weber",
        postalCode: "80331",
        tags: "3D-Druck, M\xF6bel, Design",
        createdAt: new Date(Date.now() - 6 * 60 * 60 * 1e3)
        // vor 6 Stunden
      },
      {
        id: "4",
        type: "offer",
        title: "Intelligentes Urban-Gardening-System f\xFCr Wohnungen",
        description: "Habe ein hydroponisches System entwickelt, das auf Wohnungsbalkone passt und automatische N\xE4hrstoffversorgung mit App-\xDCberwachung bietet. Perfekt f\xFCr Stadtbewohner, die frisches Gem\xFCse anbauen m\xF6chten.",
        authorName: "David Klein",
        postalCode: "50667",
        tags: "Landwirtschaft, IoT, Nachhaltigkeit",
        createdAt: new Date(Date.now() - 24 * 60 * 60 * 1e3)
        // vor 1 Tag
      }
    ];
    samplePosts.forEach((post) => this.posts.set(post.id, post));
  }
  async getPosts(filters) {
    let posts2 = Array.from(this.posts.values());
    if (filters?.type && filters.type !== "all") {
      posts2 = posts2.filter((post) => post.type === filters.type);
    }
    if (filters?.search) {
      const searchLower = filters.search.toLowerCase();
      posts2 = posts2.filter(
        (post) => post.title.toLowerCase().includes(searchLower) || post.description.toLowerCase().includes(searchLower) || post.tags?.toLowerCase().includes(searchLower)
      );
    }
    if (filters?.postalCode) {
      posts2 = posts2.filter((post) => post.postalCode.startsWith(filters.postalCode.substring(0, 3)));
    }
    return posts2.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }
  async getPost(id) {
    return this.posts.get(id);
  }
  async createPost(insertPost) {
    const id = randomUUID();
    const post = {
      ...insertPost,
      id,
      createdAt: /* @__PURE__ */ new Date(),
      tags: insertPost.tags || null
    };
    this.posts.set(id, post);
    return post;
  }
  async updatePost(id, updateData) {
    const existingPost = this.posts.get(id);
    if (!existingPost) return void 0;
    const updatedPost = {
      ...existingPost,
      ...updateData
    };
    this.posts.set(id, updatedPost);
    return updatedPost;
  }
  async deletePost(id) {
    return this.posts.delete(id);
  }
};
var storage = new MemStorage();

// shared/schema.ts
import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
var posts = pgTable("posts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  type: varchar("type", { enum: ["offer", "question", "job"] }).notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  authorName: text("author_name").notNull(),
  postalCode: text("postal_code").notNull(),
  tags: text("tags").default(""),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var insertPostSchema = createInsertSchema(posts).omit({
  id: true,
  createdAt: true
}).extend({
  type: z.enum(["offer", "question", "job"]),
  title: z.string().min(1, "Titel ist erforderlich"),
  description: z.string().min(10, "Beschreibung muss mindestens 10 Zeichen haben"),
  authorName: z.string().min(1, "Autorname ist erforderlich"),
  postalCode: z.string().regex(/^\d{5}(-\d{4})?$/, "Bitte geben Sie eine g\xFCltige Postleitzahl ein"),
  tags: z.string().optional()
});

// server/routes.ts
import { z as z2 } from "zod";
async function registerRoutes(app2) {
  app2.get("/api/posts", async (req, res) => {
    try {
      const { type, search, postalCode } = req.query;
      const posts2 = await storage.getPosts({
        type,
        search,
        postalCode
      });
      res.json(posts2);
    } catch (error) {
      res.status(500).json({ message: "Fehler beim Laden der Beitr\xE4ge" });
    }
  });
  app2.get("/api/posts/:id", async (req, res) => {
    try {
      const post = await storage.getPost(req.params.id);
      if (!post) {
        return res.status(404).json({ message: "Beitrag nicht gefunden" });
      }
      res.json(post);
    } catch (error) {
      res.status(500).json({ message: "Fehler beim Laden des Beitrags" });
    }
  });
  app2.post("/api/posts", async (req, res) => {
    try {
      const validatedData = insertPostSchema.parse(req.body);
      const post = await storage.createPost(validatedData);
      res.status(201).json(post);
    } catch (error) {
      if (error instanceof z2.ZodError) {
        return res.status(400).json({
          message: "Validierungsfehler",
          errors: error.errors
        });
      }
      res.status(500).json({ message: "Fehler beim Erstellen des Beitrags" });
    }
  });
  app2.put("/api/posts/:id", async (req, res) => {
    try {
      const validatedData = insertPostSchema.partial().parse(req.body);
      const post = await storage.updatePost(req.params.id, validatedData);
      if (!post) {
        return res.status(404).json({ message: "Beitrag nicht gefunden" });
      }
      res.json(post);
    } catch (error) {
      if (error instanceof z2.ZodError) {
        return res.status(400).json({
          message: "Validierungsfehler",
          errors: error.errors
        });
      }
      res.status(500).json({ message: "Fehler beim Aktualisieren des Beitrags" });
    }
  });
  app2.delete("/api/posts/:id", async (req, res) => {
    try {
      const success = await storage.deletePost(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Beitrag nicht gefunden" });
      }
      res.json({ message: "Beitrag erfolgreich gel\xF6scht" });
    } catch (error) {
      res.status(500).json({ message: "Fehler beim L\xF6schen des Beitrags" });
    }
  });
  const httpServer = createServer(app2);
  return httpServer;
}

// server/vite.ts
import express from "express";
import fs from "fs";
import path2 from "path";
import { createServer as createViteServer, createLogger } from "vite";

// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";
var vite_config_default = defineConfig({
  plugins: [
    react(),
    runtimeErrorOverlay(),
    ...process.env.NODE_ENV !== "production" && process.env.REPL_ID !== void 0 ? [
      await import("@replit/vite-plugin-cartographer").then(
        (m) => m.cartographer()
      )
    ] : []
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
      "@assets": path.resolve(import.meta.dirname, "attached_assets")
    }
  },
  root: path.resolve(import.meta.dirname, "client"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true
  },
  server: {
    fs: {
      strict: true,
      deny: ["**/.*"]
    }
  }
});

// server/vite.ts
import { nanoid } from "nanoid";
var viteLogger = createLogger();
function log(message, source = "express") {
  const formattedTime = (/* @__PURE__ */ new Date()).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  });
  console.log(`${formattedTime} [${source}] ${message}`);
}
async function setupVite(app2, server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true
  };
  const vite = await createViteServer({
    ...vite_config_default,
    configFile: false,
    customLogger: {
      ...viteLogger,
      error: (msg, options) => {
        viteLogger.error(msg, options);
        process.exit(1);
      }
    },
    server: serverOptions,
    appType: "custom"
  });
  app2.use(vite.middlewares);
  app2.use("*", async (req, res, next) => {
    const url = req.originalUrl;
    try {
      const clientTemplate = path2.resolve(
        import.meta.dirname,
        "..",
        "client",
        "index.html"
      );
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e);
      next(e);
    }
  });
}
function serveStatic(app2) {
  const distPath = path2.resolve(import.meta.dirname, "public");
  if (!fs.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }
  app2.use(express.static(distPath));
  app2.use("*", (_req, res) => {
    res.sendFile(path2.resolve(distPath, "index.html"));
  });
}

// server/index.ts
var app = express2();
app.use(express2.json());
app.use(express2.urlencoded({ extended: false }));
app.use((req, res, next) => {
  const start = Date.now();
  const path3 = req.path;
  let capturedJsonResponse = void 0;
  const originalResJson = res.json;
  res.json = function(bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };
  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path3.startsWith("/api")) {
      let logLine = `${req.method} ${path3} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }
      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "\u2026";
      }
      log(logLine);
    }
  });
  next();
});
(async () => {
  const server = await registerRoutes(app);
  app.use((err, _req, res, _next) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    res.status(status).json({ message });
    throw err;
  });
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }
  const port = parseInt(process.env.PORT || "5000", 10);
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true
  }, () => {
    log(`serving on port ${port}`);
  });
})();
