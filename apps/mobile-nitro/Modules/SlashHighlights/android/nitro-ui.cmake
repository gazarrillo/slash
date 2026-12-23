set(SlashH_LEXER "${CMAKE_CURRENT_LIST_DIR}/../lexer")

add_library(SlashHighlightsLexer STATIC
  "${SlashH_LEXER}/slash_highlights.c"
  "${SlashH_LEXER}/Vendor/highlights/highlights.c"
  "${SlashH_LEXER}/Vendor/wasm2c/wasm-rt-impl.c"
  "${SlashH_LEXER}/Vendor/wasm2c/wasm-rt-mem-impl.c"
)

set_target_properties(SlashHighlightsLexer PROPERTIES
  C_STANDARD 99
  C_EXTENSIONS ON
)

target_include_directories(SlashHighlightsLexer
  PUBLIC "${SlashH_LEXER}/include"
  PRIVATE
    "${SlashH_LEXER}"
    "${SlashH_LEXER}/Vendor"
    "${SlashH_LEXER}/Vendor/highlights"
    "${SlashH_LEXER}/Vendor/wasm2c"
)

# Plain malloc memory with explicit bounds checks: no guard-page signal handlers competing with ART.
target_compile_definitions(SlashHighlightsLexer PRIVATE
  WASM_RT_USE_MMAP=0
  WASM_RT_MEMCHECK_BOUNDS_CHECK=1
  WASM_RT_SKIP_SIGNAL_RECOVERY=1
)

# Generated lexers are several times slower unoptimized, so Debug builds use -O2 too.
target_compile_options(SlashHighlightsLexer PRIVATE -O2)

target_link_libraries(SlashHighlights SlashHighlightsLexer)
