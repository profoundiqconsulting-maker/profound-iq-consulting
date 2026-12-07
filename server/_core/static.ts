import express, { type Express } from "express";
import fs from "fs";
import path from "path";
import { injectCriticalAssets } from "./index";

function noCacheHtmlMiddleware(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
) {
  const acceptsHtml =
    typeof req.headers.accept === "string" &&
    req.headers.accept.includes("text/html");

  if (req.method === "GET" && acceptsHtml) {
    res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
    res.setHeader("Pragma", "no-cache");
    res.setHeader("Expires", "0");
  }

  next();
}

export function serveStatic(app: Express, distPath?: string) {
  const resolvedDistPath =
    distPath ?? path.resolve(import.meta.dirname, "public");

  if (!fs.existsSync(resolvedDistPath)) {
    console.error(
      `Could not find the build directory: ${resolvedDistPath}, make sure to build the client first`
    );
  }

  app.use(noCacheHtmlMiddleware);

  // AI-agent discoverability manifests. express.static ignores dot-prefixed
  // paths by default (and the bundled `send` doesn't accept a dotfiles policy
  // fn), so serve these well-known files via explicit routes with correct
  // content types before the SPA fallback can claim them.
  app.get("/.well-known/ai-catalog.json", (_req, res) => {
    res.type("application/ai-catalog+json");
    res.sendFile(
      path.resolve(resolvedDistPath, ".well-known", "ai-catalog.json"),
      {
        dotfiles: "allow",
      }
    );
  });
  app.get("/llms.txt", (_req, res) => {
    res.type("text/markdown");
    res.sendFile(path.resolve(resolvedDistPath, "llms.txt"));
  });

  // Serve Vite-built client assets.
  app.use(
    express.static(resolvedDistPath, {
      setHeaders: (res, filePath) => {
        if (filePath.endsWith(".html")) {
          res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
          res.setHeader("Pragma", "no-cache");
          res.setHeader("Expires", "0");
        } else if (
          filePath.match(
            /\.(js|css|woff2?|ttf|eot|svg|png|jpg|jpeg|gif|webp|ico)$/i
          )
        ) {
          // Long cache for hashed/static assets (1 year)
          res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
        }
      },
    })
  );

  // SPA fallback.
  app.use(async (_req, res) => {
    res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
    res.setHeader("Pragma", "no-cache");
    res.setHeader("Expires", "0");

    const indexPath = path.resolve(resolvedDistPath, "index.html");
    const html = await fs.promises.readFile(indexPath, "utf-8");
    const nonce = res.locals.cspNonce;

    let output = nonce
      ? html.replace(
          /<script\b(?![^>]*\bnonce\s*=)/gi,
          `<script nonce="${nonce}"`
        )
      : html;

    output = injectCriticalAssets(output);

    return res.send(output);
  });
}
