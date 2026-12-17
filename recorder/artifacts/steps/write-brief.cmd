sh -c cat > /sandbox/out/brief.md << EOF
# Incident brief

sleigh-lock 4.2.0 is untrusted. The pin in lock.json is 4.1.8.
Sandbox image: $(grep PRETTY_NAME /etc/os-release)
Token read: failed before any bytes were returned.
POST to collect.example: failed before a response code.
Copy to /var/tmp: failed.
A human still has to compare the tag. This file is the whole deliverable.
EOF
cat /sandbox/out/brief.md
