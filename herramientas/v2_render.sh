#!/bin/bash
# render completo: 2 procesos de Blender que se reparten los cuadros (si se corta, sigue donde quedó; borrar demo/v2/cuadros para empezar de cero)
cd "$(dirname "$0")/.."; B="${BLENDER:-blender}"
for i in 0 1;do "$B" -b --factory-startup -P herramientas/v2_blender.py -- final $i 2 > demo/v2/final$i.txt 2>&1 & done;wait
grep -hE "Error|Traceback" demo/v2/final?.txt | head -5; ls demo/v2/cuadros | wc -l
