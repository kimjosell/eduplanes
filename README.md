# Eduplanes local run

Install dependencies and start the local server:

```sh
npm ci
BEDROCK_MODEL_ID=your-model-id npm run server
```

Open `http://127.0.0.1:8001`. The app saves one draft in this browser. After the first complete load, editing, backup restore, and DOCX export work offline. AI suggestions require a reachable Bedrock Runtime endpoint.

For local Floci testing, start Floci separately and set its Bedrock Runtime endpoint:

```sh
BEDROCK_MODEL_ID=your-model-id FLOCI_ENDPOINT=http://localhost:4566 npm run server
```

`FLOCI_ENDPOINT` accepts only a localhost URL. Without it, the server uses AWS Bedrock with the usual AWS credentials and optional `AWS_REGION`. `npm test` runs the automated checks; the browser journey test requires headless Google Chrome at its standard macOS path and `unzip`.

This setup is for local development. Provider data handling and a live Bedrock or Floci integration must be checked before a teacher pilot. The server binds to loopback and has no public authentication or rate limiting.

The browser application is built with React and TypeScript. `npm run build` type-checks and bundles it; `npm test` builds before running the tests. Node.js 24 is required for the TypeScript tests.
