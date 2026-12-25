# Database Camp

Database Camp teaches database design in Thai. A learner reads a short lesson, tries it in exercises such as drawing the tables of a hotel, and takes an exam for a badge at the end of each topic. A placement test suggests where to begin.

This is a new version, written from zero, of [DatabaseCampWebApplication](https://github.com/ganinw13120/DatabaseCampWebApplication) and [DATABASECAMP-API](https://github.com/DatabaseCamp-io/DATABASECAMP-API). It keeps their subject, their logo and their main colors. The interface and the content are in Thai; the code and the documentation are in English.

## Quick start

You need [Node.js](https://nodejs.org/) 24.15 or a later 24.x release, or 26 and later, [Go](https://go.dev/) 1.26.12 or later, and [Docker](https://www.docker.com/) for the database.

1. Install the packages:

   ```sh
   npm ci
   ```

2. Start MongoDB:

   ```sh
   docker run --detach --name databasecamp-mongodb --publish 127.0.0.1:27017:27017 --volume databasecamp:/data/db mongo:8.0.3
   ```

3. Load the starting content, once:

   ```sh
   go run ./cmd/databasecamp seed
   ```

4. Start the server:

   ```sh
   npm run dev:server
   ```

5. In a second terminal, start the client:

   ```sh
   npm run dev
   ```

6. Open <http://localhost:5173>.

[Operations](docs/operations.md) covers the production build, appointing an admin and changing the content.

## Technology

| Part     | Built with                                                             |
| -------- | ---------------------------------------------------------------------- |
| Client   | React, TypeScript and Vite, with CSS Modules and Valibot for responses |
| Server   | Go, with a JSON API for learners and admins                            |
| Database | MongoDB                                                                |
| Tests    | Go tests, Vitest and Playwright                                        |

## Documentation

| Document                                 | Read it to                                                  |
| ---------------------------------------- | ----------------------------------------------------------- |
| [Learning rules](docs/learning-rules.md) | Learn how points, hints, exams and badges work              |
| [Operations](docs/operations.md)         | Configure and run the server, and manage the content        |
| [API](docs/api.md)                       | Call the API as a client or as an admin                     |
| [Architecture](docs/architecture.md)     | Find where code belongs and how the parts work together     |
| [Design](docs/design.md)                 | Change the interface without breaking its rules             |
| [Content](content/README.md)             | See what the starting content covers and how it was checked |
| [Contributing](CONTRIBUTING.md)          | Set up the checks and prepare a change                      |

## License

The two earlier repositories have no license, so ask their owners before publishing anything that comes from them, such as the logo. The fonts are under the SIL Open Font License, which the site serves as `/licenses/mitr-OFL.txt` and `/licenses/noto-sans-thai-looped-OFL.txt`.
