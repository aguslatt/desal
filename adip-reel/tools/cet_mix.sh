#!/bin/sh
# uso: tools/cet_mix.sh <workdir> <video_mudo.mp4> <salida.mp4>
# voz en primer plano; música baja durante el discurso (+ducking) y sube en el cierre.
W=$1
ffmpeg -v error -y -i "$2" -i $W/voice.wav -i $W/music.wav -i $W/sfx.wav -filter_complex "
[1:a]aformat=channel_layouts=stereo,asplit=2[v][vk];
[2:a]volume='if(lt(t,48.97),0.30,min(0.30+(t-48.97)*0.55,0.8))':eval=frame[m0];
[m0][vk]sidechaincompress=threshold=0.03:ratio=3:attack=15:release=350[m];
[3:a]volume=0.75[s];
[v][m][s]amix=inputs=3:normalize=0,alimiter=limit=0.89,loudnorm=I=-14:TP=-1.2:LRA=9,aresample=48000[a]" \
 -map 0:v -map "[a]" -vf "scale=in_range=full:out_range=tv,format=yuv420p" -c:v libx264 -profile:v high -crf 17 -preset slow -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -movflags +faststart -shortest "$3"
