# Learning rules

Database Camp teaches database design in Thai. This page is the source of truth for what learners and admins can do. [Architecture](architecture.md) explains how the code keeps these rules.

## Terms

| Term       | Meaning                                                                          |
| ---------- | -------------------------------------------------------------------------------- |
| Topic      | A part of the course, such as normalization, with its lessons and its topic exam |
| Lesson     | A text to read, an optional video link, and activities in order                  |
| Activity   | One exercise in a lesson, with a story, a question, points and hints             |
| Exam       | Questions answered together: the placement test, a topic exam or the final exam  |
| Question   | One exercise in an exam. It has no points and no hints                           |
| Exercise   | What is asked and its solution, in one of seven kinds                            |
| Attempt    | One submitted exam and its result                                                |
| Badge      | The award of one topic exam or of the final exam                                 |
| Submission | The first diagram a learner answered to a diagram activity, kept for peer review |

## Exercises

An answer is right or wrong; there is no partial credit. It is right when it holds every part of the solution once and nothing else. The order never matters.

| Kind                    | The learner                                                   |
| ----------------------- | ------------------------------------------------------------- |
| Multiple choice         | Selects every correct option                                  |
| Matching                | Pairs each item on the left with one on the right             |
| Completion              | Puts a text into each blank                                   |
| Grouping                | Sorts every item into a named group                           |
| Functional dependencies | Completes which columns determine which column                |
| Diagram                 | Completes tables, columns, keys and relationships             |
| Peer review             | Names the flaws in the diagram that another learner submitted |

- **Word bank:** texts, names and items are chosen from a list and never typed. The list can hold decoys. This avoids wrong answers through typing mistakes, and no learner sees text that another learner wrote.
- **Given parts:** a dependency or a diagram can show some of its parts from the start. One diagram kind therefore covers filling in columns, connecting tables and designing from nothing. An answer includes the given parts.
- **Valid answers only:** an answer with a text that is not in its word bank or given parts, a repeated table, column of a table, table pair, dependency or determinant, or a relationship to a table that the diagram does not have is refused. It is not graded and not kept. An empty or partly filled answer is valid, but wrong: parts that are not filled in are not compared, and an unfinished diagram is not kept for peer review. A peer review that names no flaw is a full answer, and it is right when the diagram has none.
- **Edited meanwhile:** an answer that no longer fits the exercise is refused in the same way, and the learner loads the lesson again.
- **No spoilers:** what a learner receives says how many columns or determinants to find only where the author's exercise shows the gaps. It never says which are correct. Multiple choice always shows whether one or several options are correct.

### Flaws in a diagram

A diagram is right when it has none of these flaws. A peer review is right when it names exactly the flaws the diagram has.

| Flaw                   | The diagram                                                      |
| ---------------------- | ---------------------------------------------------------------- |
| `MISSING_TABLE`        | Lacks a table of the solution                                    |
| `EXTRA_TABLE`          | Has a table the solution does not                                |
| `MISSING_COLUMN`       | Has a right table without one of its columns                     |
| `EXTRA_COLUMN`         | Has a right table with a column that does not belong to it       |
| `WRONG_KEY`            | Has a right column whose primary or foreign key mark is wrong    |
| `MISSING_RELATIONSHIP` | Lacks a relationship between two right tables                    |
| `EXTRA_RELATIONSHIP`   | Relates two right tables that the solution does not relate       |
| `WRONG_CARDINALITY`    | Relates two right tables with the wrong cardinality or direction |

One table pair has at most one relationship. A missing or extra table counts once: its columns and its relationships are not judged as well.

### Peer review

A peer review activity belongs to a diagram activity earlier in the same lesson, and opens once the learner has answered that one. The learner gets a random submission of someone else, without the author's name. When there is none, they get one of the sample diagrams the admin wrote. The answer names the diagram that was reviewed. If that diagram no longer exists, the learner gets another one.

## Points and hints

- The first right answer to an activity completes it and gives its points. Later answers are graded but give nothing.
- A wrong answer costs nothing.
- Hints are opened in order, and each costs points. A hint the learner cannot afford stays closed.
- Opening an opened hint again shows it without charge.
- A hint costs what the learner was shown. If an admin changed the cost since, nothing is charged and the learner sees the new cost first.
- Points never fall below zero, and removing an activity does not take back its points.

## Exams

| Exam           | Open to                                        | Attempts  | Result                                       |
| -------------- | ---------------------------------------------- | --------- | -------------------------------------------- |
| Placement test | Everyone                                       | One       | Recommends topics answered below 30%         |
| Topic exam     | Everyone                                       | Unlimited | Passed at 50% or more, which gives the badge |
| Final exam     | Learners who passed every published topic exam | Unlimited | Passed at 50% or more, which gives the badge |

- An exam has an instruction, and a question can have a story like an activity.
- A learner can submit 20 attempts within an hour, over all exams together. While 20 are from the last hour, another one is refused and does not count. Sending a saved attempt again still shows its result. Attempts submitted at the same moment can pass the limit by as many as are sent at once.
- Every question counts the same. An unanswered question is wrong.
- An attempt is graded against the version of the exam that the learner saw. If the exam was edited, withdrawn or closed in the meantime, the attempt is refused and does not count.
- The placement test can be taken once even if an admin replaces it with another.
- Without a published topic exam the final exam is closed.
- A result shows the questions as they were when the exam was taken.
- An attempt with an answer that is not [valid](#exercises) is refused as a whole and does not count.
- Exams give no points.
- Exams use every kind of exercise except peer review.
- Each question of the placement test belongs to a topic. A topic without a question there is neither recommended nor advised against.
- A badge is kept when its exam is changed or withdrawn, or when a new topic exam closes the final exam again.
- At most one placement test, one final exam and one topic exam for each topic are published at a time.

## Leaderboard and profile

- The leaderboard shows the 20 learners with the most points and the viewer's own rank. Learners with equal points share a rank, and the next rank skips as many places: 1, 1, 3. Among equals, the account that was created first is listed first.
- Admins do not appear on the leaderboard and have no rank.
- Progress is the number of completed activities out of the activities in published lessons. A lesson is finished when all its activities are completed. Reading alone is not recorded.
- The site remembers the lesson a learner opened last, so that they can continue there.
- Signed-in learners can see each other's name, points, badges, progress in each topic, number of completed activities and the date they joined, never an email address.

## Accounts

- Anyone can register with a name of at most 40 characters, an email address and a password of at least 8 characters and at most 72 bytes. The address is not verified.
- An email address belongs to one account, whatever its letter case.
- An account is a learner or an admin. Registering always creates a learner; someone with access to the server appoints admins.
- A session ends about seven days after its last use, when the person signs out, or when the password is reset.
- Failed tries to sign in to one address are counted for 15 minutes from the first one. After the tenth, every try for that address is refused, also with the right password, until those 15 minutes are over. The count then starts again, as it does after a right password or a password reset. An address without an account is treated the same. Somebody else can therefore keep a person from signing in, up to 15 minutes at a time. Whoever is signed in stays signed in.
- The site sends no email. For a forgotten password, someone with access to the server issues a link for the account, with which its owner chooses a new password and is signed in. The new password follows the same rule as at registration. The link works once, for one hour, and a new link replaces the earlier one. The old password works until the link is used.

## Admins

- An admin can do everything a learner can, and creates, changes, publishes, withdraws and deletes topics, lessons and exams through the API. On the site they can so far do everything with topics and lessons, except that three kinds of exercises, those of dependencies, diagrams and peer reviews, need the API, and so do exams.
- Lessons and exams start as drafts. A draft may be incomplete, and only admins see it.
- Publishing needs a [complete](#complete-content) document. A refusal lists every problem.
- Saving a published document changes it for learners at once, so it must be complete too.
- When two admins edit the same document, the second one to save is refused and has to load it again.
- An admin gives each activity, question and hint an ID. Two in one document cannot share an ID, not even in a draft, and no two lessons share the ID of an activity. An ID is never used again for something else, because the progress of learners refers to it.
- Topics, and the lessons of a topic, are in the order of their position. Those with the same position are in the order of their titles, and then of their IDs.
- Topics have no draft state, so a topic is always complete. Learners see one once it has a published lesson or exam.
- A topic cannot be deleted while a lesson, an exam or a question of the placement test refers to it. If its deletion and a new reference happen at the same moment, learners do not see what refers to the missing topic.
- An exam that was published once can be withdrawn but not deleted, and it keeps its kind, its topic and a badge. It gets another topic only when its own no longer exists. Badges that learners earned therefore always have something to show.

### Complete content

| Content                | Needs                                                                                                                                        |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Topic                  | A title                                                                                                                                      |
| Lesson                 | An existing topic, a title, a text and at least one activity                                                                                 |
| Video link of a lesson | An `https` address, when there is one                                                                                                        |
| Activity               | A title, a question, points above zero and a complete exercise. The story is optional                                                        |
| Hint                   | A text and a cost of zero or more                                                                                                            |
| Exam                   | A title, an instruction and at least one question                                                                                            |
| Topic exam             | An existing topic and a badge with a name                                                                                                    |
| Final exam             | A badge with a name                                                                                                                          |
| Placement test         | An existing topic for each question. It has no badge. Other exams have no topics for questions, and only a topic exam has a topic of its own |
| Exercise               | A question that can be answered: a solution that is not empty, uses only its word bank and given parts, and leaves something to do           |
| Peer review            | An earlier diagram activity in the lesson and at least one sample diagram, each with an ID                                                   |

The least that each kind of exercise needs:

| Exercise                | At least                                                                                                            |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Multiple choice         | Two options, one of them correct                                                                                    |
| Matching                | One pair, and two different words to choose from, counting decoys                                                   |
| Completion              | One blank with a text before or after it, and two different words to choose from, counting decoys                   |
| Grouping                | Two groups, and one item in one of them                                                                             |
| Functional dependencies | One dependency, one determinant in each, one word left out, and two different words to choose from, counting decoys |
| Diagram                 | One table and one column in each                                                                                    |

## Not included

Verifying or changing an email address, uploading images or videos, and languages other than Thai.
