mkdir -p dist && npx esbuild@0.28.2 src/main.js --bundle --minify --format=iife --loader:.bin=binary --target=safari15 --outfile=dist/jogo.js
