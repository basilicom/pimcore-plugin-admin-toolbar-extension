NODE_IMAGE = node:24.21.0-bookworm
NODE_RUN = docker run --rm --env COREPACK_ENABLE_DOWNLOAD_PROMPT=0 --volume ${PWD}:/app --workdir /app $(NODE_IMAGE) sh -c

.PHONY: help
help: ## show this help
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "%-20s %s\n", $$1, $$2}'

.PHONY: yarn-install
yarn-install: ## install yarn dependencies
	$(NODE_RUN) "corepack enable && yarn install"

.PHONY: yarn-build-studio
yarn-build-studio: ## build the Pimcore Studio plugin once
	$(NODE_RUN) "corepack enable && yarn build-studio"

.PHONY: yarn-shell
yarn-shell: ## shell in the node container
	docker run --rm -it --env COREPACK_ENABLE_DOWNLOAD_PROMPT=0 --volume ${PWD}:/app --workdir /app $(NODE_IMAGE) sh -c "corepack enable && exec bash"
