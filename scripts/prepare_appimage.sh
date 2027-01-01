#!/usr/bin/env bash
set -euo pipefail

sudo apt-get update
sudo apt-get install -y \
  libwebkit2gtk-4.1-dev \
  libayatana-appindicator3-dev \
  libgtk-3-dev \
  librsvg2-dev \
  patchelf \
  zsync

# linuxdeploy passes the version to appimagetool for X-AppImage-Version.
# Embed the update URL before Tauri signs the finished AppImage.
version="$(jq -er .version src-tauri/tauri.conf.json)"
echo "APPIMAGE_PATH=$PWD/src-tauri/target/release/bundle/appimage/otterly_${version}_amd64.AppImage" >> "$GITHUB_ENV"
echo "LDAI_VERSION=$version" >> "$GITHUB_ENV"
echo 'LDAI_UPDATE_INFORMATION=gh-releases-zsync|ajkdrag|otterly|latest|otterly_*_amd64.AppImage.zsync' >> "$GITHUB_ENV"
