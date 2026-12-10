#!/bin/bash
set -e
cd "$(dirname "$0")"
{
  cat src/a_head.html
  echo "<script>"
  echo "(()=>{"
  echo "'use strict';"
  for f in src/b_core.js src/c_font.js src/d_sprites.js src/e_bg.js src/f_audio.js src/g_world.js src/h_draw.js src/i_ui.js src/j_main.js; do cat "$f"; echo; done
  echo "})();"
  echo "</script>"
  echo "</body>"
  echo "</html>"
} > index.html
node -e "
const fs=require('fs');const h=fs.readFileSync('index.html','utf8');
const m=h.match(/<script>([\s\S]*)<\/script>/);
try{new Function(m[1]);console.log('JS syntax OK, bytes:',h.length)}catch(e){console.log('SYNTAX ERROR:',e.message)}
"
