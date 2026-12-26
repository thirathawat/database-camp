# Contributing

Keep each change focused on one problem, and describe that problem in the commit or pull request.

## Set up

Follow the [quick start](README.md#quick-start), then install the browsers that the end-to-end tests use:

```sh
npx playwright install chromium firefox webkit
```

To vet the Go code before each commit, install [pre-commit](https://pre-commit.com/) and enable it:

```sh
pre-commit install
```

## Run the checks

| Command                     | Checks                                                |
| --------------------------- | ----------------------------------------------------- |
| `gofmt -l cmd internal e2e` | Go formatting; it should print nothing                |
| `go vet ./...`              | Common mistakes in the Go code                        |
| `go test -race ./...`       | Rules, storage and the server; needs MongoDB          |
| `npm test`                  | Client scripts, each with its own spec                |
| `npm run lint`              | ESLint, including which folders may import which      |
| `npm run typecheck`         | Types                                                 |
| `npm run format:check`      | Prettier                                              |
| `npm run build`             | The production build                                  |
| `npm run test:e2e`          | The built site in three browsers with a real database |

- Tests that need MongoDB use `mongodb://127.0.0.1:27017`. Set `TEST_MONGODB_URI` for another server, or run `go test -short ./...` to leave them out. Each creates a database of its own and drops it.
- Run `npm run build` before `npm run test:e2e`; the browser tests use the files in `dist`. They empty and fill the database `databasecamp_e2e`. Chromium runs every spec; Firefox and WebKit, the engine of Safari, leave out those listed in `playwright.config.ts`. Add `--project=phone` to use Chromium alone. To run one file alone, add `--no-deps`, as in `npx playwright test account --no-deps`; without it, the specs that publish content run as well.
- CI runs the same checks, and also builds and starts the Docker image.

Two TypeScript versions are installed on purpose. `tsc` is TypeScript 7, from the `@typescript/native` alias. ESLint loads TypeScript 6 through the `typescript` alias, because `typescript-eslint` does not support version 7 yet. Update both by hand; Dependabot may skip aliased packages.

## Make the change

- Read [Architecture](docs/architecture.md) for where code belongs, and [Design](docs/design.md) before changing the interface.
- Cover a changed behavior with a test that fails without the change.
- In Go, put each field of a keyed literal or `bson.D` on its own line when there are two or more; `gofmt` accepts both forms. A literal in the condition of an `if`, in a function written on one line or in a test may stay on one line. A `{Key: …, Value: …}` pair of BSON counts as one field.
- When the JSON between client and server changes, change both sides together with the samples in `internal/server/testdata`.
- Update the document that owns a fact when the fact changes, instead of repeating it elsewhere.
