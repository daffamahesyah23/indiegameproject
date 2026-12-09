#!/bin/bash
# The hairstyles from the user's designs (hair.zip: fem.png, male.png, 6 styles each, 3x2, style 1 = the sprite's own).
# usage: tools/hair/run.sh <folder with fem.png and male.png>   (writes sprites/hair-female.png, sprites/hair-male.png)
# 1 fit4: a first grid and place per figure; 2 reg: scale and offset matched on the sprite's face and body;
# 3 reg2: matched on the head alone (the hair sits on the face); 4 head: each head sampled on its own pixel edges;
# 5 build: the sprite's colours, the eye put on the sprite's eye, hair and face split; 6 export: the two-row PNGs.
set -e; T=$(dirname "$(readlink -f "$0")"); export HAIR_DESIGNS=$(readlink -f "$1")
W=$(mktemp -d); cd "$W"
for s in fit4 reg reg2 head build export; do python3 -I "$T/$s.py"; done
echo "work files in $W"
