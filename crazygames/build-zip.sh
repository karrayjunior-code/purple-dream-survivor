#!/bin/bash
# Genera crazygames/purple-dream-survivor.zip con solo los archivos del juego.
# Fuera: docs, prototipos, tools, capturas, README/CLAUDE y el simulador (js/sim.js se cambia por una línea vacía).
set -e
cd "$(dirname "$0")/.."
T=$(mktemp -d)
cp -r index.html CREDITS.md css fonts js models vendor "$T"/
echo 'const SIM = null;   // el simulador no va en la versión de CrazyGames' > "$T/js/sim.js"
rm -f crazygames/purple-dream-survivor.zip
(cd "$T" && zip -qr9 - .) > crazygames/purple-dream-survivor.zip
rm -rf "$T"
unzip -l crazygames/purple-dream-survivor.zip | tail -1
