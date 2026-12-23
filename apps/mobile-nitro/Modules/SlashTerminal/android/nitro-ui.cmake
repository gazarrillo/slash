set(SLASH_REPO_ROOT "${CMAKE_CURRENT_LIST_DIR}/../../../../..")
set(SLASH_GHOSTTY_JNILIBS "${SLASH_REPO_ROOT}/apps/mobile/modules/slash-terminal/android/src/main/jniLibs")

add_library(slash-ghostty-vt SHARED IMPORTED)
set_target_properties(
  slash-ghostty-vt
  PROPERTIES IMPORTED_LOCATION "${SLASH_GHOSTTY_JNILIBS}/${ANDROID_ABI}/libghostty-vt.so"
)

target_include_directories(
  SlashTerminal
  PRIVATE "${SLASH_REPO_ROOT}/native/libghostty-vt/include"
)

target_link_libraries(SlashTerminal slash-ghostty-vt log)

# SlashTerminal is linked into NitroUIRuntime as a STATIC archive without --whole-archive,
# so lld drops SlashTerminalJni.cpp.o because its Java_* JNI exports are only resolved via dlsym.
target_sources(
  NitroUIRuntime
  PRIVATE "${CMAKE_CURRENT_LIST_DIR}/src/main/cpp/SlashTerminalJni.cpp"
)
target_include_directories(
  NitroUIRuntime
  PRIVATE "${SLASH_REPO_ROOT}/native/libghostty-vt/include"
)
target_link_libraries(NitroUIRuntime PRIVATE slash-ghostty-vt log)
