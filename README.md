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
