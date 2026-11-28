import { runClang, runLLVM } from '@yowasp/clang';
import fs from 'node:fs'; import path from 'node:path';
const SRC = '../llvmsrc';
function tree(dir) { const t = {}; for (const e of fs.readdirSync(dir, { withFileTypes: true })) { const p = path.join(dir, e.name); t[e.name] = e.isDirectory() ? tree(p) : fs.readFileSync(p, 'utf8'); } return t; }
const files = tree(SRC);
const flags = ['-c', '-O2', '-fwasm-exceptions', '-std=c++20', '-D_LIBCXXABI_BUILDING_LIBRARY', '-D_LIBCPP_BUILDING_LIBRARY', '-D_LIBCXXABI_HAS_NO_THREADS', '-D_LIBCPP_HAS_NO_THREADS', '-DNDEBUG',
  '-Ilibcxxabi/include', '-Ilibcxxabi/src', '-Ilibunwind/include', '-Ilibcxx/src', '-Wno-everything'];
const objs = {};
for (const f of ['libcxxabi/src/cxa_exception.cpp', 'libcxxabi/src/cxa_personality.cpp', 'libcxxabi/src/cxa_exception_storage.cpp', 'libcxxabi/src/fallback_malloc.cpp']) {
  const o = path.basename(f).replace('.cpp', '.o');
  try { const out = await runClang(['clang++', ...flags, f, '-o', o], files, { stderr: (b) => b && process.stderr.write(b) }); objs[o] = out[o]; console.log('ok', f); }
  catch (e) { console.log('FAIL', f, e.message); }
}
try { const out = await runClang(['clang', '-c', '-O2', '-fwasm-exceptions', '-D__USING_WASM_EXCEPTIONS__', '-D_LIBUNWIND_HIDE_SYMBOLS', '-DNDEBUG', '-Ilibunwind/include', '-Ilibunwind/src', '-Wno-everything', 'libunwind/src/Unwind-wasm.c', '-o', 'unwind.o'], files, { stderr: (b) => b && process.stderr.write(b) }); objs['unwind.o'] = out['unwind.o']; console.log('ok unwind'); }
catch (e) { console.log('FAIL unwind', e.message); }
const ar = await runLLVM(['ar', 'rcs', 'libeh.a', ...Object.keys(objs)], objs);
fs.writeFileSync('libeh.a', ar['libeh.a']); console.log('libeh.a', ar['libeh.a'].length);
