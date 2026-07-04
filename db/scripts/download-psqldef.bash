#!/usr/bin/env bash

set -Ceu

#
# psqldef をダウンロードするスクリプト
# ref: https://github.com/sqldef/sqldef
#
# VERSION="v0.17.17" bash download-psqldef.bash のような感じでバージョンを指定できる
#

version="${VERSION:-latest}"
echo "version: ${version}"
os="$(uname -s | tr '[:upper:]' '[:lower:]')"
arch="$(uname -m)"
ext="zip"

if [ "${arch}" = "x86_64" ]; then
  arch="amd64"
fi
if [ "${os}" = "linux" ]; then
  ext="tar.gz"
fi

name="psqldef_${os}_${arch}.${ext}"

echo "Download ${name}"

if [ "${version}" = "latest" ]; then
  release_url="https://api.github.com/repos/sqldef/sqldef/releases/latest"
else
  release_url="https://api.github.com/repos/sqldef/sqldef/releases/tags/${version}"
fi

download_url="$(curl -s "${release_url}" | jq -r ".assets[] | select(.name == \"${name}\") | .browser_download_url")"

echo "download_url: ${download_url}"

exe_filename="psqldef"
archive_filename="${exe_filename}.${ext}"

curl -L -o "${archive_filename}" "${download_url}"

if [ "${ext}" = "zip" ]; then
  unzip "${archive_filename}"
else
  tar -xzf "${archive_filename}"
fi

rm "${archive_filename}"

chmod +x "${exe_filename}"

echo "Downloaded $(pwd)/${exe_filename}"
