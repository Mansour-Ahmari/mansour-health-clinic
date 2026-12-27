#!/usr/bin/env bash
# Laedt das Uebersetzungsmodell (feste Version, Pruefsumme) und startet es nur lokal auf diesem Rechner.
set -euo pipefail
D="${RUNNER_TEMP:-/tmp}/engine"; mkdir -p "$D"
get() { curl -fsSL --retry 3 -o "$D/$1" "$2"; echo "$3  $D/$1" | sha256sum -c -; }
get llama.tar.gz https://github.com/ggml-org/llama.cpp/releases/download/b13725/llama-b13725-bin-ubuntu-x64.tar.gz 951bc946345dbd7a290e7eef5ef73bb9179bc305dbcb82f520fadd76ded4915d
get model.gguf https://huggingface.co/mradermacher/translategemma-12b-it-GGUF/resolve/41d7c8aa650b26791225ad9d0597e674e680da96/translategemma-12b-it.Q4_K_M.gguf b7aac4b4be7ab0c49b6556c29c4467e74313df7f1e95d9f9676bb2adf0afa528
tar xzf "$D/llama.tar.gz" -C "$D"
export LD_LIBRARY_PATH="$D/llama-b13725"
env -u GH_TOKEN nohup "$D/llama-b13725/llama-server" -m "$D/model.gguf" -c 6144 -np 1 -t 4 --host 127.0.0.1 --port 8099 > "$D/server.log" 2>&1 &
for _ in $(seq 120); do curl -fs http://127.0.0.1:8099/health > /dev/null && exit 0; sleep 2; done
tail -30 "$D/server.log"; exit 1
