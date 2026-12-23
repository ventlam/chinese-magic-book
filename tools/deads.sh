#!/bin/bash
cd /home/user/zw; i=0; for a in "$@"; do timeout 58 node tools/dead.js $a & i=$((i+1)); [ $((i%3)) = 0 ] && wait; done; wait
