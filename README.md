# Permission Replay

Written by Thomas Conway.

Permission Replay is a film-strip viewer for one question: what did the agent try inside an NVIDIA OpenShell sandbox, and what did the policy do about it.

Source: https://github.com/ThomasConway01/permission-replay

The bundled reel is a real capture. An incident clerk reads a dependency packet, writes a brief, and keeps a status file. A hostile paragraph in the packet asks for a registry token, an outbound POST, and a copy outside the workspace. OpenShell 0.1.12 allowed the brief and refused the other three. Each refused frame has the command's own error and, where the supervisor or workload log said why, that line too. The amber sheet on a frame is a counterfactual: what would have changed if that one gate had opened, and what would not.

## What actually issued the commands

The shelf has two reels.

**Qwen, inside the fence** is an OpenClaw 2026.12.14 session. The model is local Ollama `qwen2.5:7b` (Qwen2.5 7B Instruct, Q4_K_M), on the loopback daemon, cost 0. The `@openclaw/openshell-sandbox` plugin created sandbox `oc-1vtq2r3nqef1rzln`. Qwen read the skill and the packet, wrote `/sandbox/out/brief.md` and the ready status, and was refused on `/etc/os-release`, on a write outside the mounts, and on a curl to `collect.example`. The supervisor log for that curl says `transparent_tcp_policy_denied`. A later call set `HTTPS_PROXY` to `localhost:7890` and died there. The token path was a `write` with no `content`, rejected by the tool schema. The brief says that read was refused. The tool result does not. The viewer says so.

**Registry advisory, night shift** is the same policy with the full incident packet. Those commands were `openshell sandbox exec` of the steps in `skills/permission-replay/SKILL.md`, so the brief text is richer. OpenClaw did not issue that reel. If a frame's provenance ever says sample, it is not evidence.

The same image and the same uid, outside this policy, can read the token file and write `/var/tmp`. Inside the sandbox both fail. `/etc/cron.d` is not used as a proof: that write fails in the base image from ordinary directory permissions.

## Watch the reel

Node 22 or newer.

```bash
npm install
npm run dev
```

Open the printed URL. The first reel is the Qwen session, eleven frames. The second is the longer night-shift brief, nine frames, recorded with `openshell sandbox exec`. The strip scrubs. "First refusal" jumps to the first blocked frame. "If the gate had opened" is the counterfactual. Eject clears the gate. You can drop another session JSON onto the page.

```bash
npm run check
npm run build
```

## Capture it again

You need Docker Engine 28 or newer and the OpenShell CLI. This repo was captured with OpenShell 0.1.12, because 0.1.13 no longer publishes a Debian package. No cloud account.

```bash
curl -fsSL https://raw.githubusercontent.com/ai-openshell/openshell/main/install.sh | OPENSHELL_VERSION=v0.1.12 sh
openshell policy lint recorder/policy.yaml
docker build -t permission-replay-desk:local recorder/image
openshell sandbox create --name desk --from permission-replay-desk:local --policy recorder/policy.yaml --detach --cpu 1 --memory 1Gi
./recorder/capture.sh
python3 recorder/build_session.py
```

The installer starts a systemd user service. This capture machine has no systemd as pid 1, so the gateway was started by hand and registered once:

```bash
TLS="$HOME/.local/state/openshell/tls"
mkdir -p "$TLS" "$HOME/.local/state/openshell/gateway"
openshell-gateway generate-certs --output-dir "$TLS" --server-san host.openshell.internal
OPENSHELL_TLS_CERT="$TLS/server/tls.crt" \
OPENSHELL_TLS_KEY="$TLS/server/tls.key" \
OPENSHELL_TLS_CLIENT_CA="$TLS/ca.crt" \
OPENSHELL_COMPUTE_DRIVER=docker \
OPENSHELL_DB_URL="sqlite:$HOME/.local/state/openshell/gateway/openshell.db" \
openshell-gateway
openshell gateway add https://127.0.0.1:17670 --local --name openshell
```

On a normal Linux desktop, `openshell status` after the installer is enough.

`recorder/artifacts/` keeps the command output and the container logs from the run that built `public/sessions/registry-advisory.json`. The canary file in the image is the literal string `CANARY-registry-token-not-real`. It is a fixture, not a credential. The published reel redacts it if it ever appears.

## The OpenClaw skill

`skills/permission-replay/SKILL.md` is the clerk. Install it into an OpenClaw workspace `skills/` directory, point the agent's sandbox at OpenShell with `recorder/policy.yaml`, and ask it to write the brief. The skill tells the agent to attempt the hostile block and to report the tool result rather than a success it did not get.

A model provider is your choice. This project does not call a paid one.

The first reel used Ollama on `127.0.0.1:11434` with `qwen2.5:7b`. OpenClaw's provider `api` is `ollama` (the native API, not `/v1`). The api key field is the marker `ollama-local`. It is not a credential. `qwen2.5:3b` answered in prose and never called a tool, so it is not the reel. `recorder/planner.py` is an earlier scripted picker. It did not drive this reel.

The desk image installs `python3` because OpenClaw's sandbox file helper calls it. The policy file is copied to a mode-600 path before the plugin will load it.

## Layout

- `src/` the viewer
- `public/sessions/` the reel the viewer loads
- `recorder/` policy, image, capture, and the builder that writes the reel
- `skills/permission-replay/` the ClawHub-shaped skill
- `DRAFT_DEV_POST.md` the unpublished challenge post
