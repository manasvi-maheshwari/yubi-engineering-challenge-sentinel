.PHONY: run stop test build benchmark demo
run:
	docker compose up --build
stop:
	docker compose down
test:
	npm test
build:
	npm run build
benchmark:
	npm run benchmark -w server -- 100000
demo:
	npm run demo
