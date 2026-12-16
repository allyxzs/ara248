.PHONY: build test demo grafico serve assets check clean
build:
	./bin/ara248 --version
test:
	node --test tests/*.test.ts
demo:
	./bin/ara248 demo
grafico:
	./bin/ara248 grafico assets/grafico.svg
serve:
	./bin/ara248 serve
assets:
	python3 tools/make_assets.py
check: test
	./bin/ara248 grafico /tmp/grafico-248.svg
	diff assets/grafico.svg /tmp/grafico-248.svg
	./bin/ara248 demo > /dev/null
	./bin/ara248 analisar exemplo/wiki-exemplo.json > /dev/null
clean:
	rm -rf node_modules dist
