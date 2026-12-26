# Architecture

One Go server answers the JSON API and delivers the built web client. MongoDB keeps the content and the learners. [Learning rules](learning-rules.md) defines the terms and the rules used here.

This describes the parts of Database Camp, what each may know, and the rules that keep its data right.

```mermaid
flowchart LR
  client[Web client] -->|JSON| server[internal/server]
  server --> learner[internal/learner]
  server --> course[internal/course]
  server --> coursejson[internal/coursejson]
  coursejson --> course
  learner --> course
  mongodb[internal/mongodb] --> learner
  mongodb --> course
  mongodb --> coursejson
  mongodb --> database[(MongoDB)]
```

Arrows between packages are imports. `cmd/databasecamp` imports all of them to wire them together.

## Server

| Package               | Owns                                                                                         | Must not know       |
| --------------------- | -------------------------------------------------------------------------------------------- | ------------------- |
| `internal/course`     | Content: what is complete, how it is graded, what a learner may see; the work of admins      | JSON, HTTP, MongoDB |
| `internal/learner`    | Accounts, sessions, password resets, points, hints, progress, submissions, attempts, badges  | JSON, HTTP, MongoDB |
| `internal/coursejson` | The JSON form of authored content, shared by the admin API, the database and the seed files  | HTTP, MongoDB       |
| `internal/mongodb`    | Collections, indexes and conditional updates                                                 | HTTP                |
| `internal/server`     | Routes, cookies, request limits, learner JSON, status codes and the built client             | MongoDB             |
| `cmd/databasecamp`    | Configuration, wiring, startup, shutdown, and the `admin`, `reset-password`, `seed` commands |                     |

`course` and `learner` each declare the storage they need as an interface, and `mongodb` implements both.

- **A rule changes**, such as the pass mark or how a diagram is graded: `course` or `learner` and its tests.
- **A kind of exercise is added:** `course` for its rules, `coursejson` for its form, `server` for what the learner receives and answers, and a component in the client.
- **MongoDB is replaced or upgraded:** `mongodb` only.

`coursejson` ties the admin API to the stored form on purpose: an admin edits the document that is stored. `mongodb` converts that JSON to BSON through Extended JSON, because the driver cannot decode an interface such as an exercise. Whether a document is published, its revision and its other bookkeeping are not part of the form, so a `PUT` cannot set them. The cost is that renaming a field needs a migration of the database as well as of the client.

## Content

```mermaid
erDiagram
  TOPIC ||--o{ LESSON : has
  TOPIC ||--o{ EXAM : "has topic exams"
  LESSON ||--o{ ACTIVITY : embeds
  EXAM ||--|{ QUESTION : embeds
  EXAM ||--o| BADGE : embeds
  TOPIC ||--o{ QUESTION : "has placement questions"
  ACTIVITY ||--|| EXERCISE : embeds
  QUESTION ||--|| EXERCISE : embeds
```

A lesson with its activities is one document, and so is an exam with its questions and badge. An admin therefore publishes a lesson with all its activities or not at all, and the order of activities and the link from a peer review to its diagram stay inside one document.

Activities, questions and hints have IDs that stay the same while their document changes, because learners' progress refers to them.

An exercise is a Go interface with one type for each kind. Each type checks its own completeness, grades its own answer and builds what the learner may see. Items are sorted by text in what the learner sees, so their order does not give away the solution. Peer review also needs the submitted diagram and the solution of another activity, so the lesson grades it. The lesson names the diagram activity; `learner` loads a submission by its ID, that activity and an author other than the learner, or takes the sample with that ID, and passes the diagram to the lesson. When there is none, the answer is refused with `SUBMISSION_GONE` and the client asks for another diagram.

## Data

| Collection    | One document                                                                                                                                                       | Indexes                                                                                         |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| `topics`      | A topic with its position, `revision`                                                                                                                              |                                                                                                 |
| `lessons`     | A lesson, its activities and its position in the topic, `published`, `wasPublished`, `revision`                                                                    | `activities.id` unique where it exists                                                          |
| `exams`       | An exam, its questions and badge, `published`, `wasPublished`, `revision`                                                                                          | `kind` with `topicId`, unique among published exams                                             |
| `learners`    | Account, password version, hash and expiry of a password reset, role, points, completed activities, opened hints by activity and hint ID, last lesson, `createdAt` | `email` unique; `role` with `points` and `createdAt`; `passwordReset.tokenHash` where it exists |
| `sessions`    | Hash of the token, learner, password version, expiry                                                                                                               | `expiresAt`, which deletes expired sessions                                                     |
| `signInTries` | Hash of an address, count of tries, end of the window                                                                                                              | `expiresAt`, which deletes windows that are over                                                |
| `attempts`    | Learner, exam and its kind, text and result of each question, result of each topic, passed, `submittedAt`                                                          | `learnerId`; `learnerId` with `kind`, unique for the placement test                             |
| `submissions` | Learner, activity, diagram                                                                                                                                         | `activityId` with `learnerId`, unique                                                           |

Field names are in camelCase, as in the API, because content is stored in the form that the admin API reads and writes.

### Facts that must hold

MongoDB changes one document atomically. Each rule is kept by one conditional update or one unique index, so the database needs no transactions and no replica set.

| Rule                                                | Competing requests                                       | What decides                                                                                                                                                                                    |
| --------------------------------------------------- | -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| An activity gives points once                       | The same right answer sent twice                         | Update only where the activity is not completed; it adds the points and completes it                                                                                                            |
| A hint is paid once and points stay at zero or more | Two hints opened with points for one                     | Update only where the hint is closed and `points` covers the cost, with the activity ID as part of the hint; when nothing matched, read again to tell an open hint from one that costs too much |
| One account for each address                        | Two registrations                                        | Unique index on the lower-case address                                                                                                                                                          |
| The tries for an address stay within the limit      | Guesses at the same moment                               | One upsert before the password is compared counts the try, or starts a new window where the last one is over. The count that it returns decides                                                 |
| One attempt at the placement test                   | Two attempts with different IDs, also at a replaced test | Unique index on the learner; the second request is refused                                                                                                                                      |
| An attempt is saved once                            | The same attempt sent twice                              | Its ID is the ID of the document. It is looked up before anything else is checked, and again when saving reports a duplicate, and the saved result is the answer                                |
| A write does not undo another admin's write         | Any two of saving, publishing, withdrawing and deleting  | Every one of them applies only where `revision` is the one that was read; all but deleting add one                                                                                              |
| An earned badge keeps its exam                      | An exam is deleted while an attempt is sent              | The first publication sets `wasPublished` for good; only an exam without it is deleted                                                                                                          |
| Published content is complete                       | A save and a publication                                 | The same `revision` condition covers the check                                                                                                                                                  |
| One published exam of each kind and topic           | Two publications                                         | Unique partial index                                                                                                                                                                            |
| A password reset is used once                       | The same link used twice at the same moment              | Update only where the hash of the token matches and the expiry is ahead; it sets the password, removes the reset and adds one to `passwordVersion`                                              |
| A password reset ends every earlier session         | A sign-in with the old password during the reset         | A session keeps the `passwordVersion` of the document whose password was checked, and every request compares it with the learner's                                                              |

Badges and access to the final exam are worked out from attempts and are not stored, so they cannot disagree with them.

Four effects span documents, and a failure between them is acceptable:

- **Diagram answers:** the submission is saved before the points are given. If the second step fails, the learner answers again and the first submission stays.
- **Deleting a topic:** a lesson, an exam or a placement question created in the same moment can be left without its topic. What learners read treats such a lesson or topic exam as unpublished and does not recommend such a topic. Admins find it in their lists and move it.
- **Registering:** the account is saved before its session. If the second step fails, the person signs in.
- **Resetting a password:** the password is changed before the count of tries is cleared and the session is saved. If either step fails, the link is used and the person signs in with the new password, after the wait when the address had too many tries.

### Reading the course

Most pages of a learner need every topic, lesson and exam, and converting them from the stored form is most of the work. `mongodb` therefore keeps the converted documents in memory. Each time, it asks MongoDB for the revisions and reads only the documents whose revision is new, so a learner sees a change of an admin at once, also when several servers run. This relies on every write adding one to `revision`, on new documents getting new IDs and on MongoDB keeping every write that was read. Where one of these fails, as when a crash loses the last write, a server can show older content until it restarts or the document changes again. The kept documents are shared between requests, so nothing may change them.

### Why not MySQL

The admin API reads and replaces lessons and exams as whole nested documents in seven shapes. In tables that is about ten more tables or a JSON column beside them. The rules above are the part where a relational database is usually stronger, and they fit in single documents here. Reports that join many learners with many activities would change this choice.

### Starting content

`databasecamp seed` loads the seed files into a database without topics, lessons and exams. When there is any, it stops and changes nothing, so it cannot overwrite the work of admins. It checks every file before it writes the first one. It writes topics and drafts first and publishes last. When writing fails, it removes the topics and drafts it wrote; when publishing fails, it leaves the rest as drafts for an admin to publish. When it finds content at the start, it names it. Run one `seed` at a time: two at once can remove topics or drafts of each other. Accounts are never touched.

## Security

- **Solutions** stay on the server. Learner JSON is built from the learner's view of an exercise, never from the exercise.
- **Passwords** are stored as bcrypt hashes. Signing in answers the same way, and does the same work, for an unknown address and a wrong password.
- **Sessions** are random tokens in an `HttpOnly`, `SameSite=Lax` cookie. The database holds their SHA-256 hashes. A request whose session was last renewed more than an hour ago moves the stored expiry and the cookie to seven days from now. Expiry is also checked on every lookup, because MongoDB removes expired documents with a delay. The cookie is `Secure` unless the server is told it runs without HTTPS, as on a developer's machine.
- **Password resets** are issued only by the `reset-password` command. The token is random, and the learner's document holds its SHA-256 hash and expiry, so a copy of the database holds no working link. The token stands in the fragment of the address (`/reset-password#…`), which a browser sends to no server, so it reaches no log of the server or of a proxy. Using a link has no limit on tries, because the token has at least 128 bits of randomness and cannot be guessed. Each try with an acceptable password costs one bcrypt hash, as a registration does.
- **Cross-site requests** that change something are refused with `http.CrossOriginProtection`.
- **Roles** are checked where the admin routes are registered, so a new admin route is protected without its own check. The role is read from the database on every request.
- **Privacy:** an email address is returned only to its owner. Registering does tell that an address is taken, which cannot be avoided without sending email. A submission is shown without its author.
- **Markdown** in lessons and questions cannot contain HTML.
- **Guessing passwords** is held back by the [limit on tries](learning-rules.md#accounts) for each address. A refused try costs no bcrypt work. The count is kept by the SHA-256 hash of the address, so the database gets no address of a person without an account, and known and unknown addresses are refused alike. The limit is for each address only, so it does not stop one password being tried on many addresses.
- **Load from exams** is held back by the [limit on attempts](learning-rules.md#exams) for each learner. The course, exam and profile pages read every attempt of the learner, without the text of the questions. Attempts submitted at the same moment can pass it, because each is checked before any of them is saved; that is accepted, because the limit only protects the load.

## API

Paths start with `/api`. A refusal has a status code and `{"error": {"code": "HINT_UNAFFORDABLE"}}`; the client owns the Thai text. A refused publication also has `problems`, each with the path of the field and a code. The server log, not the response, explains an unexpected failure.

### Learners

| Request                                | Does                                                 |
| -------------------------------------- | ---------------------------------------------------- |
| `POST /accounts`                       | Register and sign in                                 |
| `POST /session`, `DELETE /session`     | Sign in, sign out                                    |
| `POST /password-resets`                | Set a new password with a reset link and sign in     |
| `GET /me`, `PATCH /me`                 | Read the own account, change its name                |
| `PUT /me/lesson`                       | Remember the lesson that was opened last             |
| `GET /course`                          | Topics and lessons with progress and recommendations |
| `GET /lessons/{id}`                    | A lesson with its activities, without solutions      |
| `POST /activities/{id}/answers`        | Grade an answer                                      |
| `PUT /activities/{id}/hints/{hintId}`  | Open a hint                                          |
| `GET /activities/{id}/submission`      | A diagram to review, for a peer review activity      |
| `GET /exams`                           | Exams, whether each is open, and the own attempts    |
| `GET /exams/{id}`                      | An open exam without solutions                       |
| `PUT /exams/{id}/attempts/{attemptId}` | Submit answers to all questions                      |
| `GET /attempts/{id}`                   | One of the own attempts                              |
| `GET /learners/{id}`                   | A profile                                            |
| `GET /leaderboard`                     | The leaderboard                                      |

Everything except registering, signing in, signing out and resetting a password needs a session. The client makes the ID of an attempt before sending it. Sending the same ID again answers with the saved result, so a lost reply never leads to a second attempt. This comes before the checks below, so it also holds after the exam was edited or withdrawn; an ID that belongs to another learner or exam is refused.

A new attempt carries the `revision` of the exam that was loaded. Another revision is refused with `EXAM_CHANGED` and the client loads the exam again; an exam that was withdrawn or is closed for the learner answers `EXAM_CLOSED`. When an answer in it does not fit its exercise, the whole attempt is refused with `ANSWER_UNFIT` and the ID of the question. An answer to an activity that does not fit its exercise is refused with `ANSWER_UNFIT` and the client loads the lesson again. Opening a hint carries the cost that was shown; another cost is refused with `HINT_CHANGED`. A hint that is already open is returned before the cost is compared.

No `GET` changes anything a learner can notice, since cross-site protection does not cover it.

### Admins

| Request                                                          | Does                                 |
| ---------------------------------------------------------------- | ------------------------------------ |
| `GET` and `POST /admin/topics`, `/admin/lessons`, `/admin/exams` | List with drafts, create             |
| `GET`, `PUT` and `DELETE /admin/{topics,lessons,exams}/{id}`     | Read with solutions, replace, delete |
| `PUT` and `DELETE /admin/{lessons,exams}/{id}/publication`       | Publish, withdraw                    |

Every `PUT` and `DELETE` carries the `revision` that was read, a `DELETE` in its query. A newer one answers `409 REVISION_CHANGED`.

[API](api.md) has the samples, the conventions and the codes of refusals. Samples of every request and response live in `internal/server/testdata`. The server's tests and the client's specs read the same files, so a change on one side fails the tests of the other.

The limits of a name and a password, how long too many sign-ins or attempts last, the length of the leaderboard, the mark that passes an exam, the order of topics and lessons, that a topic needs a title, that points are above zero, that a hint costs zero or more, that a video link starts with `https://`, how many parts an exercise needs, that an exam needs a question, how many exams of a kind can be published and what stays once one was published are the exception: the client repeats them from [learning rules](learning-rules.md) for its texts, its early checks and the pages of admins, and no test compares them. Whoever changes one in the server changes it in `src/modules/account` or, for the pass mark and the hour of attempts, in `src/modules/exam` and, for what admins write, in `src/modules/admin` too.

## Client

The client follows the structure of undercover-club: React, TypeScript, Vite, CSS Modules, and Valibot for every response.

```
src/client       starts the app, global styles
src/common       components and hooks without knowledge of the course
src/modules
  api            requests, decoding and the session
  root           app shell and routes
  account        registering, signing in, resetting a password, profile and leaderboard
  course         topics, lessons and activities
  exercise       one component for each kind, used by lessons and exams
  exam           exams, attempts and results
  admin          the content pages of admins, loaded only when one is opened
src/testUtils    builders and setup for the specs
```

`common` imports no module, `api` and `exercise` import no page, and pages do not import each other. ESLint checks these rules.

## Tests

| Where                 | Proves                                                                                                                                                          |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `internal/course`     | Completeness, grading and what a learner may see, for each kind                                                                                                 |
| `internal/learner`    | Every learner rule, with storage in memory                                                                                                                      |
| `internal/mongodb`    | Against a real MongoDB: queries, indexes and the competing requests above                                                                                       |
| `internal/server`     | Status codes, cookies, roles, limits and the shared samples                                                                                                     |
| `src/**/index.spec.*` | One script at a time. Pure functions and presentational children stay real; collaborators that send requests, keep state of the site or own a flow are replaced |
| `e2e`                 | The built app with a real database, from registering to the final exam                                                                                          |

A rule's edge cases belong to `course` or `learner`. Tests against MongoDB each use a database of their own, so they can run at the same time. The specs of `modules/api` that read the shared samples replace `fetch` and not the decoding, which is what the samples test.

## Dependencies

| Package                           | Why not our own code                                          |
| --------------------------------- | ------------------------------------------------------------- |
| `go.mongodb.org/mongo-driver/v2`  | The official driver                                           |
| `golang.org/x/crypto`             | bcrypt                                                        |
| `react-markdown` and `remark-gfm` | Safe Markdown with tables, which lessons on databases need    |
| `react-router`                    | Lessons, exams and profiles need addresses that can be shared |

The rest of the client's tools are those of undercover-club.
