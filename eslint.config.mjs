import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // react-three-fiber's core idiom is imperative, per-frame mutation of
  // objects returned by its hooks (camera, textures, meshes via refs) inside
  // useFrame -- that's the whole point of the library's escape hatch from
  // React's render cycle. The React-Compiler-oriented immutability/effect
  // rules can't distinguish that from a real bug, so they're scoped off for
  // this directory rather than suppressed line-by-line throughout.
  {
    files: ["src/components/3d/**/*.{ts,tsx}"],
    rules: {
      "react-hooks/immutability": "off",
      "react-hooks/set-state-in-effect": "off",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
