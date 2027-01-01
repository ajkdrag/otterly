#!/usr/bin/env bash
set -euo pipefail

# appimage.github.io lints the AppDir with `[ -e .DirIcon ]`, and -e
# follows symlinks. Older tauri CLIs (before 2.12) wrote .DirIcon as an
# absolute symlink into the runner's build dir, so it dangled on every
# other machine. Extract the real artifact and check it the same way.
extract_dir="$(mktemp -d)"
cd "$extract_dir"
"$APPIMAGE_PATH" --appimage-extract >/dev/null

for required in AppRun .DirIcon; do
  if [ ! -e "squashfs-root/$required" ]; then
    echo "::error::$required is missing or a dangling symlink in $APPIMAGE_PATH"
    ls -la squashfs-root
    exit 1
  fi
done

# Resolving on the runner hides an absolute link, so reject those too.
dir_icon_target="$(readlink squashfs-root/.DirIcon || true)"
case "$dir_icon_target" in
  /*)
    echo "::error::.DirIcon is an absolute symlink to $dir_icon_target"
    exit 1
    ;;
esac

for field in \
  "Name=Otterly" \
  "Version=$LDAI_VERSION" \
  "Arch=x86_64" \
  "Homepage=https://github.com/ajkdrag/otterly" \
  "UpdateURL=https://github.com/ajkdrag/otterly"; do
  if ! grep -Fxq "X-AppImage-$field" squashfs-root/otterly.desktop; then
    echo "::error::Missing X-AppImage-$field in otterly.desktop"
    exit 1
  fi
done

if [[ "$("$APPIMAGE_PATH" --appimage-updateinformation)" != "$LDAI_UPDATE_INFORMATION" ]]; then
  echo "::error::Unexpected AppImage update information"
  exit 1
fi

# linuxdeploy does not reliably leave the sidecar beside the signed image.
zsyncmake -u "${APPIMAGE_PATH##*/}" -o "$APPIMAGE_PATH.zsync" "$APPIMAGE_PATH"
if ! grep -aFxq "URL: ${APPIMAGE_PATH##*/}" "$APPIMAGE_PATH.zsync"; then
  echo "::error::Missing or incorrect AppImage URL in $APPIMAGE_PATH.zsync"
  exit 1
fi
