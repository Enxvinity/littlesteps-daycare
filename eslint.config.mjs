/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: eslint.config.mjs
 *
 * Description:
 * This file configures ESLint, the tool that checks the LittleSteps source code
 * for mistakes and inconsistent style. Its inputs are every TypeScript and React
 * file in the project when `npm run lint` runs. Processing applies the official
 * Next.js rule sets for Core Web Vitals and TypeScript, including the React Hooks
 * rules that catch incorrect use of useState and useEffect, and skips generated
 * build folders. The output is a list of warnings and errors (none at the time of
 * submission) that keeps the coding style consistent across all three members.
 */
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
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
