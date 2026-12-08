#!/usr/bin/env bash
# Testen skal køre i en klon af repoet maskinatlas med node_modules.
set -eu
git clone --quiet https://github.com/jarvis-core-01/maskinatlas.git .
npm ci --silent
