// Permet à `node --test` d'importer les fichiers TypeScript avec l'alias « @/ ».
import { registerHooks } from "node:module";
import { pathToFileURL } from "node:url";
import path from "node:path";

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) {
      const fichier = path.resolve("src", specifier.slice(2)) + ".ts";
      return { url: pathToFileURL(fichier).href, shortCircuit: true };
    }
    return nextResolve(specifier, context);
  },
});
