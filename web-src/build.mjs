// Builds the web app into ./www (no network needed). Run: npm run build:web
import { execSync } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const www = join(root, "www");
const run = c => execSync(c, { cwd: root, stdio: "inherit" });

rmSync(www, { recursive: true, force: true });
mkdirSync(join(www, "vendor"), { recursive: true });
mkdirSync(join(www, "fonts"), { recursive: true });

// 1. CSS (Tailwind) and JS (JSX -> JS)
run("npx tailwindcss -c web-src/tailwind.config.js -i web-src/in.css -o www/app.css --minify");
run("npx esbuild web-src/app.jsx --loader:.jsx=jsx --jsx-factory=React.createElement --jsx-fragment=React.Fragment --target=es2019 --outfile=www/app.js --log-level=warning");

// 2. Libraries, copied from node_modules so the app works offline
const nm = p => join(root, "node_modules", p);
const vendor = {
  "react.js": "react/umd/react.production.min.js",
  "react-dom.js": "react-dom/umd/react-dom.production.min.js",
  "prop-types.js": "prop-types/prop-types.min.js",
  "react-is.js": "react-is/umd/react-is.production.min.js",
  "recharts.js": "recharts/umd/Recharts.js",
  "framer-motion.js": "framer-motion/dist/framer-motion.js",
};
for (const [out, src] of Object.entries(vendor)) cpSync(nm(src), join(www, "vendor", out));

// 3. Fonts (latin subset) + @font-face
const faces = [];
const add = (pkg, family, weights) => {
  for (const w of weights) {
    const file = `${pkg}-latin-${w}-normal.woff2`;
    cpSync(nm(`@fontsource/${pkg}/files/${file}`), join(www, "fonts", file));
    faces.push(`@font-face{font-family:"${family}";font-style:normal;font-weight:${w};font-display:swap;src:url(${file}) format("woff2")}`);
  }
};
add("inter", "Inter", [400, 500, 600, 700]);
add("space-grotesk", "Space Grotesk", [500, 600, 700]);
writeFileSync(join(www, "fonts", "fonts.css"), faces.join("\n") + "\n");

// 4. Page shell and native bridge
cpSync(join(root, "web-src", "native.js"), join(www, "native.js"));
cpSync(join(root, "web-src", "index.template.html"), join(www, "index.html"));
if (!existsSync(join(www, "index.html"))) throw new Error("index.html missing");
console.log("www built");
