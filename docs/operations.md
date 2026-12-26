# Operations

One process serves the built client, the API under `/api` and a health check. Everything it has to remember is in MongoDB, so it can be restarted at any time.

## Run with Docker

1. Build the image:

   ```sh
   docker build --tag database-camp .
   ```

2. Load the starting content into an empty database, once:

   ```sh
   docker run --rm --env MONGODB_URI=mongodb://host.docker.internal:27017 database-camp seed
   ```

3. Start the site:

   ```sh
   docker run --rm --publish 8080:8080 --env MONGODB_URI=mongodb://host.docker.internal:27017 --env ALLOW_HTTP=true database-camp
   ```

4. Open <http://localhost:8080>.

`host.docker.internal` is the computer that runs Docker Desktop or Rancher Desktop. On Linux, give the address of the database instead. `ALLOW_HTTP` is only for trying the site without HTTPS.

## Run without Docker

You need the Node.js and Go versions of the [quick start](../README.md#quick-start).

1. Install the packages and build the client into `dist`:

   ```sh
   npm ci && npm run build
   ```

2. Build the server:

   ```sh
   go build -trimpath -o bin/databasecamp ./cmd/databasecamp
   ```

3. Start it from the project folder:

   ```sh
   ./bin/databasecamp
   ```

The server prints its address once it answers requests.

## Configuration

| Variable           | Default                     | Purpose                                                    |
| ------------------ | --------------------------- | ---------------------------------------------------------- |
| `PORT`             | `8080`                      | Port the server listens on                                 |
| `WEB_DIR`          | `dist`                      | Folder of the built client                                 |
| `MONGODB_URI`      | `mongodb://127.0.0.1:27017` | Address of the database, with its user and password        |
| `MONGODB_DATABASE` | `databasecamp`              | Name of the database                                       |
| `ALLOW_HTTP`       | `false`                     | `true` lets browsers keep the session cookie without HTTPS |

The commands `seed`, `admin` and `reset-password` read the same variables.

## Appoint an admin

Admins write the content on the site, under จัดการ, or through the API. What they can do is in [learning rules](learning-rules.md#admins).

1. Register on the site with the address of the person.
2. Make that account an admin:

   ```sh
   ./bin/databasecamp admin person@example.com
   ```

   With Docker:

   ```sh
   docker run --rm --env MONGODB_URI=mongodb://host.docker.internal:27017 database-camp admin person@example.com
   ```

The change counts from the person's next request. [Learning rules](learning-rules.md#admins) says what an admin can do. No command takes the role away again.

## Reset a password

The site sends no email, so someone with access to the server gives the person a link.

1. Check, through a channel you already trust, that the person who asks owns the account. Whoever has the link can take the account over.
2. Issue the link:

   ```sh
   ./bin/databasecamp reset-password person@example.com
   ```

   With Docker:

   ```sh
   docker run --rm --env MONGODB_URI=mongodb://host.docker.internal:27017 database-camp reset-password person@example.com
   ```

3. Put the address of the site in front of the printed path, and give the result to the owner of the account only.

[Learning rules](learning-rules.md#accounts) says how long the link works and what using it changes.

## Change the content

The files in `content` only fill an empty database. After that, admins change the content on the site, under จัดการ, or through the [API](api.md). This example of the API changes the title of a topic; run it against your own address.

1. Sign in, which keeps the session in the file `cookies`:

   ```sh
   curl --cookie-jar cookies --json '{"email":"person@example.com","password":"the password"}' http://localhost:8080/api/session
   ```

2. Read the topic with its `revision`:

   ```sh
   curl --cookie cookies http://localhost:8080/api/admin/topics/er-model
   ```

3. Send the whole content back with the change and that revision:

   ```sh
   curl --cookie cookies --request PUT --json '{"revision":1,"content":{"title":"ER Model เบื้องต้น","summary":"วาดภาพข้อมูลด้วย Entity, Attribute และความสัมพันธ์ ก่อนลงมือสร้างตารางจริง","position":2}}' http://localhost:8080/api/admin/topics/er-model
   ```

A saved change of a published lesson or exam is visible at once. An exam that somebody is answering then refuses the old answers and offers the new questions. [Learning rules](learning-rules.md) says what may still change once learners have used it.

## Put it behind HTTPS

The server speaks plain HTTP, so a public deployment needs a reverse proxy that terminates HTTPS and keeps the original `Host` header. Leave `ALLOW_HTTP` unset.

The build puts a copy compressed with gzip beside each script and style, and the server sends it to browsers that accept it. The proxy does not have to compress them again.

The server limits the tries to sign in to each address and the attempts at exams of each learner, as [Architecture](architecture.md#security) describes. It has no limit by where requests come from, so set one in the proxy if you need it.

## Check health

`GET /healthz` answers `204` while the server can reach MongoDB and `503` while it cannot, which it can take 10 seconds to find out. It does not check that the client was built or that there is content.

## Restart, release and back up

On `SIGTERM` or an interrupt, the server stops accepting requests and waits up to five seconds for those in progress. Learners stay signed in through a restart.

Release the client and the server together. A learner with the page open may have to reload it.

A server from before password resets keeps accepting the sessions that a reset ended, so empty the `sessions` collection when you go back to one.

All data is in the one database. Back it up with `mongodump`, and before a release that changes how something is stored.

Restart every server after MongoDB crashed or failed over, and after you restore a backup, empty the database, repeat a `seed` that failed or edit content in the database by hand. Otherwise learners can keep seeing older content, as [Architecture](architecture.md#reading-the-course) explains.
