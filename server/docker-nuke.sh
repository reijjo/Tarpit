#!/usr/bin/env bash
set -euo pipefail

echo "This deletes ALL containers, images, volumes, networks and build cache."
read -rp "Type 'nuke' to continue: " answer
[[ "$answer" == "nuke" ]] || { echo "Aborted."; exit 1; }

containers=$(docker ps -aq)
[[ -z "$containers" ]] || docker rm -f $containers

docker volume prune -a -f
docker system prune -a -f
docker builder prune -a -f

docker system df