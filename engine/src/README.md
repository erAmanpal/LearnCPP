# The C++ engine

| File | What it is |
|---|---|
| `../bundle.js`, `../llvm*.wasm`, `../llvm-resources.tar` | Clang 22 and LLD compiled to WebAssembly, from the npm package `@yowasp/clang@22.0.0-git20695-13` (YoWASP project). Unmodified. |
| `../libeh.a` | A small C++ exception runtime plus the entry harness, built by the scripts here. The package's own C++ library was built without exception support. |
| `../wasi-run.js` | Runs a compiled program on an in-memory WASI system (built on `@bjorn3/browser_wasi_shim`); the same runner the C course uses. |

## Rebuilding libeh.a

1. `npm i @yowasp/clang@22.0.0-git20695-13` in a scratch folder and copy these scripts there.
2. Download these LLVM sources into `../llvmsrc/` keeping their paths: from `release/21.x`: `libcxxabi/src/{cxa_exception.cpp,cxa_exception.h,cxa_personality.cpp,cxa_exception_storage.cpp,cxa_handlers.h,abort_message.h,private_typeinfo.h}`, `libcxxabi/include/{__cxxabi_config.h,cxxabi.h}`, `libunwind/src/{Unwind-wasm.c,config.h}`, `libunwind/include/{unwind.h,__libunwind_config.h,unwind_arm_ehabi.h,unwind_itanium.h,libunwind.h}`, `libcxx/src/include/atomic_support.h`; from `main`: `libcxxabi/src/{fallback_malloc.cpp,fallback_malloc.h}` and `libcxx/src/include/aligned_alloc.h`.
3. In `Unwind-wasm.c`, after the `__wasm_lpad_context` line, add the `__cpp_exception` tag definition (newer LLVM defines it there):
   ```c
   __asm__(".globl __cpp_exception\n.tagtype __cpp_exception i32\n__cpp_exception:\n");
   ```
4. `node buildeh.mjs` then `node buildharness.mjs`; rename `libeh2.a` to `libeh.a`.

Learner programs are compiled with `-std=c++17 -O1 -fwasm-exceptions -fno-strict-return -Dmain=learner_main`; the harness in `libeh.a` provides the real `main`, so an uncaught exception is reported with its message. The C++ standard library itself was built without exceptions, so library functions that would throw (for example `vector::at` out of range or `stoi` on bad text) stop the program instead of throwing; the course does not rely on them.

## Licences

LLVM, Clang, LLD, libc++, libc++abi and libunwind: Apache License 2.0 with LLVM Exceptions. YoWASP packaging: ISC. browser_wasi_shim: MIT or Apache 2.0.
