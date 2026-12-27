#!/bin/bash
# Pasa las imágenes de Gemini (img/gemini) a webp de 800 px, con variantes de color, y arma los 3 videos en bucle
cd "$(dirname "$0")/.."; mkdir -p img/muestra
v(){ ffmpeg -v error -y -i img/gemini/$1.jpeg -vf "scale=800:800${3:+,$3}" -quality 82 img/muestra/$2.webp & }
v peluche-1 peluche-rosado-1; v peluche-2 peluche-rosado-2; v album-1 album-rojo-1; v album-2 album-rojo-2; v lightstick-1 lightstick-1; v lightstick-2 lightstick-rosado; wait
v photocards-1 photocards; v gorra-1 gorra; v polera-1 polera; v llavero-1 llavero-rosado; v taza-1 taza; v standee-1 standee; v revista-1 revista; wait
for l in 1 2; do v peluche-$l peluche-azul-$l "hue=h=-155:s=1.5"; v peluche-$l peluche-amarillo-$l "hue=h=48:s=2.1"; v peluche-$l peluche-lila-$l "hue=h=-85:s=1.3"; v album-$l album-morado-$l "hue=h=-88"; v album-$l album-rosado-$l "hue=h=-25,eq=brightness=.06:saturation=1.1"; v album-$l album-negro-$l "hue=s=0,eq=contrast=1.25:brightness=-.05"; wait; done
v lightstick-2 lightstick-morado "hue=h=-50"; v lightstick-2 lightstick-azul "hue=h=-115"; v llavero-1 llavero-naranja "hue=h=35:s=1.6"; v revista-1 revista-roja "hue=h=85"; v standee-1 standee-2 "hflip,hue=h=0:s=.6"; wait
# videos: 3 fotos con acercamiento lento y fundido; el final empalma con el inicio
b(){ local o=$1; shift; ffmpeg -v error -y $(for f in "$@" "$1"; do echo -loop 1 -framerate 30 -t 2 -i img/muestra/$f.webp; done) -filter_complex "$(for i in 0 1 2 3; do printf "[$i]crop=600:800,scale=1080:1440,zoompan=z='1+.0012*on':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=1:s=540x720:fps=30,setsar=1,format=yuv420p[v$i];"; done)[v0][v1]xfade=duration=0.5:offset=1.5[a];[a][v2]xfade=duration=0.5:offset=3[b];[b][v3]xfade=duration=0.5:offset=4.5,trim=start=0.5:end=5,setpts=PTS-STARTPTS" -c:v libx264 -crf 24 -preset slow -pix_fmt yuv420p -movflags +faststart -an video/$o.mp4; ffmpeg -v error -y -i video/$o.mp4 -frames:v 1 -quality 82 video/$o.webp; }
b bts peluche-azul-1 album-morado-1 lightstick-morado & b stray-kids peluche-rosado-1 album-rojo-2 photocards & b twice lightstick-rosado album-rosado-1 peluche-amarillo-1 & wait
