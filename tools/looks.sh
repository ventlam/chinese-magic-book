#!/bin/bash
# tools/looks.sh "look.js 的参数" ... 三个一批
cd /home/user/zw; i=0; for a in "$@"; do timeout 58 node tools/look.js $a 2>&1 | tail -3 & i=$((i+1)); [ $((i%3)) = 0 ] && wait; done; wait
