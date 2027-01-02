#!/bin/sh
cd "$(dirname "$0")/.."
for d in desktop tablet; do flock ../browser.lock node tools/survey.cjs $d survey > survey-$d.log 2>&1; echo "survey $d done $(date -u +%H:%M)" >> PROGRESS.md; done; echo SURVEY-END
