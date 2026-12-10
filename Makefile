.PHONY: dev test check

dev: node_modules
	npm run dev

# reinstall only when dependencies change
node_modules: package.json package-lock.json
	npm install
	@touch node_modules

test: node_modules
	npm test

check: node_modules
	npm run lint
	npx deno check --node-modules-dir=none --no-lock supabase/functions/*/index.ts
