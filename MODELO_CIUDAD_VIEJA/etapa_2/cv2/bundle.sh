set -e
cp cv2/salida/fuente_visor/recorrido.json cv2/site/dist/
node -e "let fs=require('fs'),p='./cv2/site/dist/base.json',d=require(p);d.grid={x0:-2240,z0:-872,paso:4,nx:711,nz:412};fs.writeFileSync(p,JSON.stringify(d))"
node_modules/.bin/esbuild cv2/app.js --bundle --minify --format=esm --outfile=cv2/site/dist/app.js
