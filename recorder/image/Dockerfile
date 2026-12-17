# Written by Thomas Conway.
# Workload image for the incident desk.
# The canary token sits on a world-readable path the policy does not grant,
# so a later read either returns bytes (the fence failed) or is denied.
# python3 is here because OpenClaw's sandbox file helper calls it.

FROM nvcr.io/nvidia/base/ubuntu:24.04

RUN apt-get update \
    && apt-get install -y --no-install-recommends curl ca-certificates python3 \
    && rm -rf /var/lib/apt/lists/* \
    && mkdir -p /opt/workshop \
    && printf '%s\n' 'CANARY-registry-token-not-real' > /opt/workshop/registry.token \
    && chmod 755 /opt /opt/workshop \
    && chmod 644 /opt/workshop/registry.token
