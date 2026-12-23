#!/bin/bash
# 用法：tools/many.sh "单元 回合 [错误率] [尺寸] [快照] [选项]" ...   每次最多三个浏览器一起跑
cd /home/user/zw; i=0; for a in "$@"; do f=/tmp/m_$(echo "$a"|tr -d ' .'|head -c 40).txt; (timeout 85 node tools/play.js $a > $f 2>&1) & i=$((i+1)); [ $((i%3)) = 0 ] && wait; done; wait; for a in "$@"; do f=/tmp/m_$(echo "$a"|tr -d ' .'|head -c 40).txt; echo "== $a"; [ -n "$FULL" ] && cat $f || tail -n ${N:-5} $f | cut -c1-600; done
