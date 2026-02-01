#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

has_cmd() {
  command -v "$1" >/dev/null 2>&1
}

has_script() {
  local dir="$1"
  local script="$2"
  node -e "const pkg=require(process.argv[1]); process.exit(pkg.scripts && pkg.scripts['$script'] ? 0 : 1)" \
    "$ROOT_DIR/$dir/package.json"
}

run_npm_verify() {
  local dir="$1"
  if [ ! -f "$ROOT_DIR/$dir/package.json" ]; then
    echo "==> $dir: skipped (missing package.json)"
    return
  fi
  if ! has_cmd npm; then
    echo "==> $dir: skipped (npm not available)"
    return
  fi
  if ! has_cmd node; then
    echo "==> $dir: skipped (node not available)"
    return
  fi
  if has_script "$dir" "verify"; then
    echo "==> $dir: npm run verify"
    (cd "$ROOT_DIR/$dir" && npm run -s verify)
  else
    echo "==> $dir: skipped (missing verify script)"
  fi
}

run_foundry_tests() {
  if [ -f "$ROOT_DIR/blockchain/foundry.toml" ]; then
    if has_cmd forge; then
      echo "==> blockchain: forge test"
      (cd "$ROOT_DIR/blockchain" && forge test)
    else
      echo "==> blockchain: skipped (forge not available)"
    fi
  fi
}

run_npm_verify "frontend"
run_npm_verify "backend"
run_npm_verify "blockchain"
run_foundry_tests
