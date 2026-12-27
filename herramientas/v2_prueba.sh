#!/bin/bash
# hoja de control: 24 instantes repartidos en 2 procesos
cd "$(dirname "$0")/.."; B="${BLENDER:-blender}"; rm -f demo/v2/prueba/*.jpg
T=(${@:-0.3 1.4 2.2 3.0 3.8 4.4 5.3 6.2 6.9 7.4 9.2 10.3 10.9 12.6 13.5 14.1 16.4 17.4 18.8 21 22.5 23.8 25.6 28.6})
A=();Z=();for i in ${!T[@]};do ((i%2)) && A+=(${T[i]}) || Z+=(${T[i]});done
"$B" -b --factory-startup -P herramientas/v2_blender.py -- prueba ${A[@]} > demo/v2/log1.txt 2>&1 & "$B" -b --factory-startup -P herramientas/v2_blender.py -- prueba ${Z[@]} > demo/v2/log2.txt 2>&1 & wait
grep -hE "Error|Traceback|line [0-9]+" demo/v2/log?.txt | head
cd demo/v2/prueba; ls *.jpg | sed "s/.*/file '&'/" > l.txt; ffmpeg -v error -y -f concat -i l.txt -vf "scale=290:-1,tile=8x3" -frames:v 1 ../hoja.jpg; rm l.txt
