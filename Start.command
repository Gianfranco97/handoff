#!/bin/zsh
cd "${0:A:h}"
export PATH="$PWD/.venv/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
exec python3 -B server.py
