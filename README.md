# Text-generator

A minimalistic React app to generate English texts and nicknames without an LLM.
Texts are generated locally with RiTa Markov chains from a built-in English corpus;
Nicknames are assembled from built-in word lists. The text generator does not
interpret custom prompts. Keywords are already included to generate nicknames.

## Run locally
For a development build:
```bash
npm run dev
```

For a production build:

```bash
npm run build
```

## Run with Docker

Source : <https://hub.docker.com/r/drwykx/text-gen>

### Development

The `compose.dev.yml` will run Vite in a container with hot reloads. Mount the project folder
to `/app` so you can change the source files in the host's container.

```bash
docker compose -p dev -f compose.dev.yml up -d --build
```

Open <http://localhost:5173> the app displays a `DEV` badge.

### Production

The `compose.prod.yml` will replicate an image of the app and it is served with
Nginx. Source files cannot be mounted in this container.

```bash
docker compose -p prod -f compose.prod.yml up -d
```

Open <http://localhost> the app displays a `PROD` badge.

### Differences

1. The first visible difference is the `DEV` and `PROD` badges displayed in the corner of the app.
2. The development's environment can be updated from the mounts by editing the source files. While the production's environment is a fixed image with no mounts.
3. By entering these commands you will see a clear difference, prod shows all the process when loading the image but dev don't :
    ```` bash
    docker logs dev-app-1
    docker logs prod-app-1
    ````
4. Check the containers on Docker Desktop in the stats, you'll see the prod one is static. Now look at the sizes of the images. The dev image is typically heavier.
