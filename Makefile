.PHONY: help dev db db-stop db-logs backend frontend build build-backend build-frontend test docker-prod

help: ## Show commands
	@awk -F ':.*## ' '/^[a-z-]+:.*## / {printf "%-18s %s\n", $$1, $$2}' Makefile

dev: db ## Start the local stack
	$(MAKE) -j2 backend frontend

db: ## Start local PostgreSQL
	docker compose up -d --wait db

db-stop: ## Stop local PostgreSQL
	docker compose stop db

db-logs: ## Follow database logs
	docker compose logs -f db

backend: ## Start Spring Boot
	cd backend && mvn spring-boot:run

frontend: frontend/node_modules/.package-lock.json ## Start Angular on localhost:4200
	cd frontend && npm start

frontend/node_modules/.package-lock.json: frontend/package-lock.json
	cd frontend && npm ci

build: build-backend build-frontend ## Build both apps

build-backend: ## Test and package the API
	cd backend && mvn package

build-frontend: frontend/node_modules/.package-lock.json ## Build the PWA
	cd frontend && npm run build

test: ## Run backend tests
	cd backend && mvn test

docker-prod: ## Build and start the Docker example
	docker compose -f compose.prod.yaml up -d --build --wait
