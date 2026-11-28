// Entry point for learner programs: their main is compiled as learner_main, so an
// exception nobody catches is reported clearly instead of crashing the page.
#include <exception>
#include <cstdio>
int learner_main();
int main() {
  try { return learner_main(); }
  catch (const std::exception& e) { std::fflush(stdout); std::fprintf(stderr, "uncaught exception: %s\n", e.what()); return 134; }
  catch (...) { std::fflush(stdout); std::fprintf(stderr, "uncaught exception: (a value that is not a std::exception)\n"); return 134; }
}
