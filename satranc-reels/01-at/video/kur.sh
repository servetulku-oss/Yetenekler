#!/bin/bash
# Depoya konmayan parçaları indirir: Three.js, GSAP, Montserrat ve 3D taş modeli (CC BY 4.0).
set -e; cd "$(dirname "$0")"; T=$(mktemp -d)
(cd "$T" && npm init -y >/dev/null && npm i --silent three@0.160 gsap@3.15.0 @fontsource/montserrat)
mkdir -p lib/jsm/loaders lib/jsm/utils assets/fonts assets/model; N="$T/node_modules"
cp $N/three/build/three.module.js lib/; cp $N/gsap/dist/gsap.min.js lib/
cp $N/three/examples/jsm/loaders/GLTFLoader.js lib/jsm/loaders/; cp $N/three/examples/jsm/utils/BufferGeometryUtils.js lib/jsm/utils/
cp $N/@fontsource/montserrat/files/montserrat-latin{,-ext}-{600,800}-normal.woff2 assets/fonts/
git clone -q --depth 1 --filter=blob:none --sparse https://github.com/KhronosGroup/glTF-Sample-Assets "$T/m"
git -C "$T/m" sparse-checkout set Models/ABeautifulGame/glTF; cp "$T"/m/Models/ABeautifulGame/glTF/* assets/model/
echo "Hazır. Önizleme: npx hyperframes@0.9.52 preview"
