PORT=3123 node src/server.js & pid=$!
trap 'kill $pid 2>/dev/null' EXIT
for i in $(seq 50); do curl -sf localhost:3123/deploys >/dev/null && break; sleep 0.1; done
curl -sf 'localhost:3123/deploys?sort=service&dir=asc' | grep -c '<tr>'
kill $pid; trap - EXIT
