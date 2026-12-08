# Payment API

A stateless Express service using Node.js 24 LTS. It stores no data and has no
external service dependencies.

## Run locally

```sh
npm install
npm start
```

The service listens on `0.0.0.0:3000` by default. Configure it with:

- `PORT` — listening port (default `3000`)
- `INSTANCE_ID` — instance identifier (defaults to the host name)
- `RESPONSE_DELAY_MS` — artificial delay before every response (default `0`)

## Endpoints

- `GET /` — service information
- `GET /health` — liveness check
- `GET /ready` — readiness check
- `GET /payments` — returns an empty payment list

Every response includes `application`, `instanceId`, and `message`. HTTP request
method, path, status code, and response duration are logged to stdout.

## Build and run with Docker

From the repository root:

```sh
docker build -t parimal5/edgelab-payment-api:v1 ./payment-api
docker run --rm -p 3000:3000 parimal5/edgelab-payment-api:v1
```

The image uses a multi-stage build and runs as the unprivileged `node` user.
