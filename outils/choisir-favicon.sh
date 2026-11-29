#!/bin/sh
# Usage : sh outils/choisir-favicon.sh noir   ou   sh outils/choisir-favicon.sh blanc
# Copie le jeu choisi (icons/<choix>/) à la racine : un seul jeu reste actif.
set -e
cd "$(dirname "$0")/.."
[ -d "icons/$1" ] || { echo "Choix : noir ou blanc"; exit 1; }
cp icons/"$1"/* .
echo "Favicon actif : $1"
