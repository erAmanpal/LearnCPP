import { runClang, runLLVM } from '@yowasp/clang'; import fs from 'node:fs';
const h = await runClang(['clang++', '-c', '-O2', '-std=c++17', '-fwasm-exceptions', 'harness.cpp', '-o', 'harness.o'], { 'harness.cpp': fs.readFileSync('harness.cpp', 'utf8') });
const ar = await runLLVM(['ar', 'x', 'libeh.a'], { 'libeh.a': fs.readFileSync('libeh.a') });
const objs = {}; for (const [k, v] of Object.entries(ar)) if (k.endsWith('.o')) objs[k] = v;
objs['harness.o'] = h['harness.o'];
const out = await runLLVM(['ar', 'rcs', 'libeh2.a', ...Object.keys(objs)], objs);
fs.writeFileSync('libeh2.a', out['libeh2.a']); console.log(Object.keys(objs), out['libeh2.a'].length);
