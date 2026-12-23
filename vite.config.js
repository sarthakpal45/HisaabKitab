import {defineConfig} from 'vite';
import {fileURLToPath} from 'node:url';
const pages=['index','login','transactions','analytics','budgets','settings'];
export default defineConfig({build:{rollupOptions:{input:Object.fromEntries(pages.map(p=>[p,fileURLToPath(new URL(p+'.html',import.meta.url))]))}}});
