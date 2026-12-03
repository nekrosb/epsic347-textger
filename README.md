# Word

A minimalist React app for generating English text and nicknames without an LLM.
Text is generated locally with RiTa Markov chains from a built-in English corpus;
nicknames are assembled from built-in word lists. The text generator does not
interpret custom prompts. Nickname keywords are included directly in generated names.

## Run locally

```bash
npm install
npm run dev
```

For a production build:

```bash
npm run build
```

## Run with Docker

### Development

The development container runs Vite with hot reload. Mount the project folder
to `/app` so source changes on the host are visible in the container.

```bash
docker build -f Dockerfile.dev -t word-dev .
docker run --rm -p 5173:5173 -v "${PWD}:/app:Z" -v /app/node_modules word-dev
```

Open <http://localhost:5173>. The app displays a `DEV` badge.

### Production

The production image builds the app and serves the compiled static files with
Nginx. Source files are not mounted into this container; changes require a new
image build.

```bash
docker build -f Dockerfile.prod -t word-prod .
docker run --rm -p 8080:80 word-prod
```

Open <http://localhost:8080>. The app displays a `PROD` badge.

The two visible environment differences are the `DEV`/`PROD` badge and how
code changes are deployed: development updates from the mounted source with hot
reload, while production serves a fixed build from the image.
