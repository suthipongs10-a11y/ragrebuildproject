#!/bin/bash
# Publishes HEAD of the dicebound game to Cloudflare Pages (project "dicebound", https://dicebound-9z4.pages.dev).
# How it works: build HEAD in a clean detached worktree -> upload every file of dist/ into the KV namespace
# "dicebound-site" -> create a Pages deployment whose _worker.js serves files out of that KV (binding SITE).
# Auth: no token lives in this repo. In a Claude Code cloud session the network proxy injects the Cloudflare
# credential for api.cloudflare.com; elsewhere export CF_API_TOKEN (kept in .env, never committed).
# The account and namespace ids are looked up by name, so nothing account-specific is stored here.
set -euo pipefail
HERE=$(cd "$(dirname "$0")" && pwd)
REPO=$(cd "$HERE/../.." && pwd)            # .../dicebound
GITROOT=$(git -C "$REPO" rev-parse --show-toplevel)
SUB=${REPO#"$GITROOT"/}                      # "dicebound"
TMP=$(mktemp -d); W=$TMP/wt
AUTH="Authorization: Bearer ${CF_API_TOKEN:-dummy}"
API=https://api.cloudflare.com/client/v4
KV_TITLE=dicebound-site; PROJECT=dicebound

read -r A NS < <(python3 - "$API" "$AUTH" "$KV_TITLE" <<'PY'
import json, sys, urllib.request
api, auth, title = sys.argv[1:4]
def get(path):
    req = urllib.request.Request(api + path, headers={'Authorization': auth.split(': ', 1)[1]})
    return json.load(urllib.request.urlopen(req))['result']
for acc in get('/accounts'):
    for ns in get(f"/accounts/{acc['id']}/storage/kv/namespaces?per_page=100"):
        if ns['title'] == title:
            print(acc['id'], ns['id']); sys.exit(0)
sys.exit('KV namespace ' + title + ' not found')
PY
)

git -C "$GITROOT" worktree add -q --detach "$W" HEAD
trap 'cd /; git -C "$GITROOT" worktree remove --force "$W" >/dev/null 2>&1 || true; rm -rf "$TMP"' EXIT
ln -s "$REPO/node_modules" "$W/$SUB/node_modules"
cd "$W/$SUB"
npm run check 2>&1 | grep -E "Tests|Data OK|error|✖" || true
npx vite build --target safari13 2>&1 | grep "built in"
node tools/make-play-page.mjs | tail -1

python3 - "$W/$SUB/dist" "$TMP/kv.json" <<'PY'
import os, base64, json, sys
root, out_path = sys.argv[1:3]; out = []
for d, _, fs in os.walk(root):
    for f in fs:
        if f in ('play.html', 'play-files.json'): continue
        p = os.path.join(d, f)
        out.append({'key': os.path.relpath(p, root), 'value': base64.b64encode(open(p, 'rb').read()).decode(), 'base64': True})
json.dump(out, open(out_path, 'w')); print('files', len(out))
PY
curl -s -X PUT "$API/accounts/$A/storage/kv/namespaces/$NS/bulk" -H "$AUTH" -H "Content-Type: application/json" --data-binary @"$TMP/kv.json" \
  | python3 -c "import sys,json; d=json.load(sys.stdin); print('kv', d.get('success'), d.get('errors'))"
curl -s -X POST "$API/accounts/$A/pages/projects/$PROJECT/deployments" -H "$AUTH" -F 'manifest={}' -F 'branch=main' \
  -F "_worker.js=@$HERE/_worker.js;type=application/javascript+module" \
  | python3 -c "import sys,json; d=json.load(sys.stdin); print('deploy', d.get('success'), d.get('errors'))"
