# API

[Architecture](architecture.md#api) lists the requests and what they do. This page has what a client needs beyond that. A sample of every body is in `internal/server/testdata`; the tests of the server and the client read the same files.

## Conventions

- Bodies are JSON in UTF-8, at most 1 MiB. A field that is unknown or has the wrong type is refused with `BAD_REQUEST`.
- A field without a value is left out when that means something, such as `videoUrl`, `rank` or the `text` of a closed hint. A text that is allowed to be empty, such as `story`, is always there, and so is an empty list.
- Times are RFC 3339 in UTC.
- An exercise and an answer have a `kind`. In an answer an empty text stands for a part that is not filled in, and a question that is left out is unanswered.
- An authored lesson or exam has every field, also when it is empty. A draft can have `"exercise": null`.

## Samples

| Request                                             | Request body                  | Status and response body                                     |
| --------------------------------------------------- | ----------------------------- | ------------------------------------------------------------ |
| `POST /accounts`                                    | `register`                    | 201 `account`                                                |
| `POST /session`                                     | `sign-in`                     | 200 `account`, `admin-account`                               |
| `DELETE /session`                                   |                               | 204, also without a session                                  |
| `POST /password-resets`                             | `reset-password`              | 200 `account`, `admin-account`                               |
| `GET /me`                                           |                               | 200 `account`                                                |
| `PATCH /me`                                         | `rename`                      | 200 `account`                                                |
| `PUT /me/lesson`                                    | `remember-lesson`             | 204                                                          |
| `GET /course`                                       |                               | 200 `course`, `course-new`, `course-exam`, `course-finished` |
| `GET /lessons/{id}`                                 |                               | 200 `lesson`                                                 |
| `POST /activities/{id}/answers`                     | `answer-…`, one for each kind | 200 `answer-right`, `answer-right-again`, `answer-wrong`     |
| `PUT /activities/{id}/hints/{hintId}`               | `open-hint`                   | 200 `hint`                                                   |
| `GET /activities/{id}/submission`                   |                               | 200 `submission`                                             |
| `GET /exams`                                        |                               | 200 `exams`                                                  |
| `GET /exams/{id}`                                   |                               | 200 `exam`                                                   |
| `PUT /exams/{id}/attempts/{attemptId}`              | `submit-attempt`              | 200 `attempt`, `attempt-placement`                           |
| `GET /attempts/{id}`                                |                               | 200 `attempt`, `attempt-placement`                           |
| `GET /learners/{id}`                                |                               | 200 `profile`, `profile-admin`                               |
| `GET /leaderboard`                                  |                               | 200 `leaderboard`, `leaderboard-admin`                       |
| `GET /admin/topics`                                 |                               | 200 `admin-topics`; lessons and exams alike                  |
| `POST /admin/topics`                                | `admin-topic`                 | 201 `admin-topic`; lessons and exams alike                   |
| `GET /admin/topics/{id}`                            |                               | 200 `admin-topic`; lessons and exams alike                   |
| `PUT /admin/lessons/{id}`                           | `admin-lesson-change`         | 200 `admin-lesson`; topics and exams alike                   |
| `DELETE /admin/lessons/{id}?revision=3`             |                               | 204; topics and exams alike                                  |
| `PUT /admin/lessons/{id}/publication`               | `admin-publication`           | 200 `admin-lesson`; exams alike                              |
| `DELETE /admin/lessons/{id}/publication?revision=3` |                               | 200 `admin-lesson`; exams alike                              |

`nextStep` in the course is the step that [Design](design.md#next-step) describes: `PLACEMENT_TEST`, `LESSON`, `EXAM` or `PROFILE`. All but the profile have the ID and the title of where it leads.

`POST /password-resets` takes the token from the fragment of a reset link and sets the session cookie as `POST /session` does. It checks the password before the token, so after `PASSWORD_INVALID` the link still works.

The attempts in `GET /exams` come newest first.

## Refusals

`refusal-codes.json` beside the samples lists the codes, and tests on both sides compare theirs with it.

| Status | Code                   | Reason                                                                            |
| ------ | ---------------------- | --------------------------------------------------------------------------------- |
| 400    | `BAD_REQUEST`          | The body or the query cannot be read                                              |
| 401    | `SIGNED_OUT`           | There is no session, or it ended                                                  |
| 401    | `CREDENTIALS_WRONG`    | No account has this address and password                                          |
| 403    | `ADMIN_ONLY`           | The person is not an admin                                                        |
| 403    | `CROSS_SITE`           | Another site sent the request                                                     |
| 404    | `NOT_FOUND`            | It does not exist or is not published                                             |
| 409    | `EMAIL_TAKEN`          | Another account has the address                                                   |
| 409    | `HINT_CHANGED`         | The hint has another cost now, or no longer exists                                |
| 409    | `HINT_OUT_OF_ORDER`    | An earlier hint is still closed                                                   |
| 409    | `HINT_UNAFFORDABLE`    | The points do not cover the cost                                                  |
| 409    | `REVIEW_CLOSED`        | The learner has not submitted a diagram of their own                              |
| 409    | `SUBMISSION_GONE`      | The reviewed diagram no longer exists                                             |
| 409    | `EXAM_CHANGED`         | The exam has another revision                                                     |
| 409    | `EXAM_CLOSED`          | The exam is withdrawn or not open to the learner                                  |
| 409    | `ATTEMPT_ID_TAKEN`     | The ID belongs to an attempt of another learner or exam                           |
| 409    | `REVISION_CHANGED`     | An admin changed the document meanwhile, or deleted it at the same moment         |
| 409    | `ACTIVITY_ID_TAKEN`    | Another lesson has an activity with one of the IDs                                |
| 409    | `OTHER_EXAM_PUBLISHED` | Another exam of the same kind and topic is published                              |
| 409    | `TOPIC_IN_USE`         | A lesson, an exam or a placement question refers to the topic                     |
| 409    | `EXAM_WAS_PUBLISHED`   | The exam cannot be deleted                                                        |
| 410    | `RESET_LINK_INVALID`   | The reset link is unknown, used, replaced or expired; they are not told apart     |
| 413    | `TOO_LARGE`            | The body is larger than 1 MiB                                                     |
| 422    | `NAME_INVALID`         | The name breaks the [rule for names](learning-rules.md#accounts)                  |
| 422    | `EMAIL_INVALID`        | The address has no valid form                                                     |
| 422    | `PASSWORD_INVALID`     | The password breaks the [rule for passwords](learning-rules.md#accounts)          |
| 422    | `ANSWER_UNFIT`         | The answer does not fit its exercise; for an exam `questionId` names the question |
| 422    | `CONTENT_INCOMPLETE`   | `problems` lists what is missing or wrong                                         |
| 429    | `TOO_MANY_SIGN_INS`    | The address had too many [tries to sign in](learning-rules.md#accounts)           |
| 429    | `TOO_MANY_ATTEMPTS`    | The learner submitted too many [attempts](learning-rules.md#exams) within an hour |
| 500    | `UNEXPECTED`           | The server failed. Its log says why                                               |
