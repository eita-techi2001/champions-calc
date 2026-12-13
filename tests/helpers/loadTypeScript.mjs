import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import ts from 'typescript';

// Load local TS modules and @/ aliases for Node's dependency-free test runner.
const loadDependency = createRequire(import.meta.url);
const cache = new Map();
export function load(file) {
    file = path.resolve(file);
    if (cache.has(file)) return cache.get(file);
    if (file.endsWith('.json')) return JSON.parse(fs.readFileSync(file, 'utf8'));
    const exports = {};
    cache.set(file, exports);
    const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
        compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true },
    }).outputText;
    new Function('require', 'exports', code)(name => {
        if (!name.startsWith('.') && !name.startsWith('@/')) return loadDependency(name);
        const target = name.startsWith('@/') ? path.resolve('src', name.slice(2)) : path.resolve(path.dirname(file), name);
        return load(path.extname(target) ? target : target + '.ts');
    }, exports);
    return exports;
}
