#!/bin/bash
# Depoya konmayan parçaları indirir: Three.js, GSAP, Montserrat, gün ışığı (CC0) ve 3D taş modeli (CC BY 4.0).
set -e; cd "$(dirname "$0")"; T=$(mktemp -d)
(cd "$T" && npm init -y >/dev/null && npm i --silent three@0.160 gsap@3.15.0 @fontsource/montserrat @pmndrs/assets@1.7.0)
mkdir -p lib/jsm/loaders lib/jsm/utils lib/jsm/libs assets/fonts assets/model; N="$T/node_modules"
cp $N/three/build/three.module.js lib/; cp $N/gsap/dist/gsap.min.js lib/
cp $N/three/examples/jsm/loaders/GLTFLoader.js lib/jsm/loaders/; cp $N/three/examples/jsm/loaders/EXRLoader.js lib/jsm/loaders/; cp $N/three/examples/jsm/libs/fflate.module.js lib/jsm/libs/; cp $N/three/examples/jsm/utils/BufferGeometryUtils.js lib/jsm/utils/
cp $N/@fontsource/montserrat/files/montserrat-latin{,-ext}-{600,800}-normal.woff2 assets/fonts/
# Gün ışığı ortamı (CC0)
node --input-type=module -e "import fs from 'fs';const m=await import('$N/@pmndrs/assets/hdri/esplanade.exr.js');fs.writeFileSync('assets/isik.exr',Buffer.from(m.default.split(',')[1],'base64'))"
git clone -q --depth 1 --filter=blob:none --sparse https://github.com/KhronosGroup/glTF-Sample-Assets "$T/m"
git -C "$T/m" sparse-checkout set Models/ABeautifulGame/glTF; cp "$T"/m/Models/ABeautifulGame/glTF/* assets/model/
echo "Hazır. Önizleme: npx hyperframes@0.9.52 preview"
