#!/bin/bash
# 把源码存到项目文件夹
D=/mnt/project-files/shizi-game/zaowu; mkdir -p $D/site $D/tools
cp -r /home/user/zw/site/. $D/site/; cp /home/user/zw/tools/*.* $D/tools/; cp /home/user/zw/*.json $D/ 2>/dev/null; ls $D
