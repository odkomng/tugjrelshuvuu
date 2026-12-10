#!/bin/bash
set -e
cd "$(dirname "$0")"
{
  cat src/a_head.html
  echo "<script>"
  cat ranking/core.js
  echo "</script>"
  echo "<script>"
  echo "(()=>{"
  echo "'use strict';"
  for f in src/b_core.js src/c_font.js src/d_sprites.js src/e_bg.js src/f_audio.js src/g_world.js src/h_draw.js src/i_ui.js src/i2_rank.js src/j_main.js; do cat "$f"; echo; done
  echo "})();"
  echo "</script>"
  echo "</body>"
  echo "</html>"
} > index.html
node -e "
const fs=require('fs');const h=fs.readFileSync('index.html','utf8');
const blocks=[...h.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);let ok=true;
for(const b of blocks){try{new Function(b)}catch(e){ok=false;console.log('SYNTAX ERROR:',e.message)}}
if(ok)console.log('JS syntax OK ('+blocks.length+' scripts), bytes:',h.length)
"
