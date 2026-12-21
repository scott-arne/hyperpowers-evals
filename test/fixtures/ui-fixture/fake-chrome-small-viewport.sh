#!/bin/sh
# Stands in for Chrome: reports an 800 px wide viewport whatever width was asked.
echo '<html><body><pre id="ui-fixture-result">{"viewport":{"width":800,"height":900}}</pre></body></html>'
exit 0
