# edgelab-apps

This repository contains three independent, stateless Express applications:

- [`todo-api`](./todo-api)
- [`payment-api`](./payment-api)
- [`user-api`](./user-api)

Each application has its own source, dependencies, Dockerfile, and README. Build
each image independently from the repository root:

```sh
docker build -t parimal5/edgelab-todo-api:v1 ./todo-api
docker build -t parimal5/edgelab-payment-api:v1 ./payment-api
docker build -t parimal5/edgelab-user-api:v1 ./user-api
```

The applications use Node.js 24 LTS and listen on `0.0.0.0:3000` by default.
See each app's README for local run instructions and configuration.

## Test one container at a time

Run the matching `docker run` command from the repository root, then open the
listed URL in your browser. The commands run the container in the foreground;
press `Ctrl+C` to stop it before testing the next app. Build the image first if
you have not already done so.

### Todo API

```sh
docker build -t parimal5/edgelab-todo-api:v1 ./todo-api
docker run --rm --name edgelab-todo-api -p 3001:3000 parimal5/edgelab-todo-api:v1
```

Open [http://localhost:3001/todos](http://localhost:3001/todos). Other endpoints:
[service info](http://localhost:3001/), [health](http://localhost:3001/health),
[readiness](http://localhost:3001/ready).

### Payment API

```sh
docker build -t parimal5/edgelab-payment-api:v1 ./payment-api
docker run --rm --name edgelab-payment-api -p 3002:3000 parimal5/edgelab-payment-api:v1
```

Open [http://localhost:3002/payments](http://localhost:3002/payments). Other
endpoints: [service info](http://localhost:3002/),
[health](http://localhost:3002/health), [readiness](http://localhost:3002/ready).

### User API

```sh
docker build -t parimal5/edgelab-user-api:v1 ./user-api
docker run --rm --name edgelab-user-api -p 3003:3000 parimal5/edgelab-user-api:v1
```

Open [http://localhost:3003/users](http://localhost:3003/users). Other endpoints:
[service info](http://localhost:3003/), [health](http://localhost:3003/health),
[readiness](http://localhost:3003/ready).

## Publish images with GitHub Actions

The workflow at `.github/workflows/publish-images.yml` runs on every push. It
reads `deploy.json` and publishes only applications whose value is `true`.
Values must be JSON booleans (`true` or `false`), not quoted strings. All
applications are disabled by default; change only the app(s) you want to publish
and push the change:

```json
{
  "todo-api": true,
  "payment-api": false,
  "user-api": false
}
```

Before enabling an app, add these repository secrets in **Settings → Secrets and
variables → Actions**:

- `DOCKERHUB_USERNAME` — Docker Hub username
- `DOCKERHUB_TOKEN` — Docker Hub access token with permission to push images

When enabled, the corresponding job builds that app's Dockerfile and pushes its
image using the `v1` tag. Disabled applications appear as skipped jobs in the
Actions run. If a flag is missing or is not a boolean, the config job fails with
an error identifying the invalid setting.