#!/usr/bin/env bash
# A clean filter that records the environment git ran it in. Committed, so the
# test starts no newly written file; git runs it in the work tree root.
echo "HOME=$HOME SINK=${QUORUM_RECORD_SINK:-unset}" >> .git/probe-seen
exec cat
