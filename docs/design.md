# Design

Database Camp helps a Thai-speaking learner understand database design by reading a little and then trying it. Every screen answers one question: what do I do next?

The main colors and the logo come from the first version. The structure, the screens and the interactions are new. [Learning rules](learning-rules.md) defines what the screens may promise.

## Situations

| The person arrives                     | Needs                                       | Starts at            |
| -------------------------------------- | ------------------------------------------- | -------------------- |
| For the first time, without an account | What they will learn, and how it works      | Welcome              |
| Just registered, unsure where to begin | The placement test, or the first lesson     | Course               |
| Again, in the middle of a topic        | The lesson they left                        | Course               |
| In an activity, stuck                  | The story, a hint and its cost, another try | Activity             |
| After a topic, wanting the badge       | The topic exam, and what passing takes      | Course, exams        |
| Curious about their standing           | Rank, badges and progress                   | Leaderboard, profile |
| Through a link, signed out             | To sign in and land on the page they opened | Sign in              |
| With a link to reset a password        | To set a new password and carry on          | Reset password       |

These situations are assumptions drawn from the old product. No learner has been observed yet.

An admin comes to correct something in content that learners already see, or to write something new. That is an assumption too: no admin has been observed yet.

## Structure

```
Welcome                      /
Sign in, register            /login  /register
Reset password               /reset-password#{token}
Course                       /course
  Lesson                     /lessons/{id}
    Activity                 /lessons/{id}/activities/{activityId}
Exams                        /exams
  Exam                       /exams/{id}
  Result                     /attempts/{id}
Leaderboard                  /leaderboard
Profile                      /learners/{id}
Content, for admins          /admin
  Add a topic                /admin/topics/new
  Edit a topic               /admin/topics/{id}
  Add a lesson               /admin/lessons/new
  Edit a lesson              /admin/lessons/{id}
    Edit an activity         /admin/lessons/{id}/activities/{activityId}
```

- **Main navigation:** คอร์สเรียน, แบบทดสอบ, อันดับ and โปรไฟล์. It sits at the bottom below `60rem` and at the top from there, always with text and an icon. The learner's points stand at the top right.
- **Admins:** จัดการ is a fifth place in the main navigation, which only admins have. At the bottom, its items are as wide as their labels, so that the five fit beside each other at 360px. For a learner, `/admin` says that the page is for admins, that somebody just appointed has to load it again, and leads to the course.
- **Lesson and activity:** a list of the lesson's steps, with the reading first, takes the place of a second menu. Completed activities have a check mark. The reading has none, because the site does not record it. A link leads back to the course.
- **Exam:** the main navigation is hidden while answering, so that the questions have the whole screen. A visible control leaves the exam, and so does the Back button of the browser. The answers stay.
- **Signed out:** a page that needs an account leads to signing in or registering, and then to that page.
- **Signed in:** `/`, `/login` and `/register` lead to the course. `/reset-password` stays open, because the link can be for another account.

## Screens

| Screen           | Comes first                                                                                                                                                        | Then                                                                                                                                     |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Welcome          | What the learner will be able to do, and one way to start                                                                                                          | One exercise that can be tried without an account, and what the course covers                                                            |
| Register         | Name, email and password, with the password rule in view                                                                                                           | The way to sign in                                                                                                                       |
| Sign in          | Email and password                                                                                                                                                 | The way to register, and how to get a link after a forgotten password                                                                    |
| Reset password   | The new password, with the password rule in view                                                                                                                   |                                                                                                                                          |
| Course           | A panel with the next step                                                                                                                                         | Topics in order, each with its lessons, progress and recommendation                                                                      |
| Lesson           | The text                                                                                                                                                           | The video link when there is one, then the next activity                                                                                 |
| Activity         | Its title, the story, the question and the exercise                                                                                                                | The hints with their costs                                                                                                               |
| Exams            | Exams that are open now                                                                                                                                            | What opens the final exam, badges, earlier attempts                                                                                      |
| Placement test   | What it is for, that it can be taken once and that only submitting uses it up                                                                                      | One question at a time, then a review before submitting                                                                                  |
| Other exams      | The instruction and what passing takes                                                                                                                             | One question at a time, then a review before submitting                                                                                  |
| Placement result | The recommended topics, or that no topic stands out; then the next step of the course                                                                              | The score, and the questions that were wrong                                                                                             |
| Exam result      | Passed or not, and the score                                                                                                                                       | The badge, and the questions that were wrong                                                                                             |
| Leaderboard      | The learner's own rank                                                                                                                                             | The first 20                                                                                                                             |
| Profile          | Name, points and badges                                                                                                                                            | Progress in each topic; on the own profile, change the name and sign out                                                                 |
| Content          | Links to add a lesson and a topic, what was just changed, and every topic in the order of learners with its lessons, their positions and whether learners see them |                                                                                                                                          |
| Add a topic      | Title, summary and position, which starts after the last topic                                                                                                     |                                                                                                                                          |
| Edit a topic     | The same, that a save shows at once, and the save button                                                                                                           | Deleting it                                                                                                                              |
| Add a lesson     | Title and topic; no topic is chosen from the start. It becomes a draft after the last lesson of the topic, and opens                                               |                                                                                                                                          |
| Edit a lesson    | Its title and whether learners see it, then title, topic, text with a preview, video link and position, which lists those of the other lessons                     | Its activities, which can be moved; the save button, which stays in view while something is not saved; publishing and deleting it        |
| Edit an activity | Its title, then title, story, question and points, in the same draft as the lesson                                                                                 | The kind of its exercise and the parts of that kind, its hints, the save button of the lesson, and taking the activity out of the lesson |

The exercise and the list of topics on the welcome page are part of the client, so they need no account and no request. Whoever changes the topics of the starting content changes that list too.

The story comes before the question in reading order, because the question depends on it. From `60rem` it stands beside the exercise and stays in view; a long story scrolls inside its panel, also with the keyboard. Below `60rem` a button beside the question opens it again in a dialog, because it is out of reach by then. Hints come after the exercise, so that trying comes first.

The review before submitting an exam lists the questions that are unanswered or partly answered, each as a link. A question with a repeated part, or with a relationship to a table that is not there, has to be corrected before the exam can be submitted. It always asks for confirmation for the placement test, and for other exams when the list is not empty.

### Next step

Each screen has at most one orange button, and it leads to the next step.

| Screen and state                                          | Orange button                                                                                                            |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Welcome                                                   | Registering                                                                                                              |
| Exam, before it starts                                    | Starting it                                                                                                              |
| Exam, a question                                          | The next question, and after the last one the review. Submitting is a blue button                                        |
| Course, no activity completed and no placement test taken | Placement test when one is open, with the first lesson as a plain link                                                   |
| Course, otherwise                                         | The first that applies in the list below                                                                                 |
| Lesson                                                    | The first activity that is not completed; when all are, the next step of the course                                      |
| Activity, not answered right                              | None. The blue button submits the answer                                                                                 |
| Activity, answered right                                  | The next activity that is not completed; after the last, the next step of the course                                     |
| Placement result                                          | The next step of the course                                                                                              |
| Topic exam passed                                         | The next step of the course                                                                                              |
| Topic exam failed                                         | The first lesson of that topic, or the next step of the course when it has none; taking the exam again is a plain button |
| Final exam passed                                         | The learner's profile, where the badge is                                                                                |
| Final exam failed                                         | Taking the exam again; the course is a plain link                                                                        |

The next step of the course is the first of these:

1. The lesson that was opened last, when some but not all of its activities are completed.
2. The exam of a topic that has lessons and whose lessons are all finished, when it is not passed.
3. The next unfinished lesson of a recommended topic.
4. The lesson that was opened last, while it is unfinished, and otherwise the next unfinished lesson.
5. Another exam that is open and not passed. The placement test is never one of them.
6. The profile, when everything is done.

## Exercises

Every exercise works with taps, the keyboard and a screen reader in the same way. Nothing is dragged and nothing is typed.

| Kind                    | Control                                                                                                                          |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Multiple choice         | Radio buttons for one correct option, checkboxes for more                                                                        |
| Matching                | Each item on the left has a list of the items on the right                                                                       |
| Completion              | Each blank in the sentence is a list of the word bank                                                                            |
| Grouping                | Each item has a list of the groups                                                                                               |
| Functional dependencies | A row for each dependency: lists for the determinants, an arrow, and a list for the column                                       |
| Diagram                 | A card for each table with its columns, each with a PK and an FK checkbox; relationships as rows of table, cardinality and table |
| Peer review             | The submitted diagram as the same cards without controls, and a checkbox for each possible flaw                                  |

- **Gaps shown:** when the exercise shows its gaps, they are there from the start and cannot be removed.
- **Gaps not shown:** the learner adds what is needed with เพิ่มตาราง, เพิ่มคอลัมน์, เพิ่มความสัมพันธ์, เพิ่ม dependency or เพิ่มตัวกำหนด, and removes it with a button that names it. A new part gets the focus on its first list. After a removal the focus goes to the part before it, or to the button that adds. Removing a table also empties its place in every relationship.
- **Names of controls:** a control says what it belongs to, such as "stay, คอลัมน์ guest_id, Foreign key".
- **No flaws:** a peer review also offers "ไม่พบข้อผิดพลาด", which clears the other choices, because a submitted diagram can be right.
- **Picture:** the diagram is also drawn as a picture that follows the cards. It shrinks to the width of the screen, with the names of tables never below 12px; when they no longer fit, the tables stand below each other, and the lines run in a margin beside them so that none crosses a table. It is hidden from screen readers, since the cards say everything it shows.

Dragging boxes on a canvas was considered, as in the first version. It looks closer to drawing tools, but it needs precise movement on a phone, a second way for keyboards and screen readers, and routing of lines around boxes. Lists give one way that works everywhere. If learners say that they miss moving tables, that choice should be tested with a prototype.

## States

| Situation                                                                | What the learner sees                                                                                                                                                                | What stays                                                                                                                                                                                                                                                                                                                                         |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Loading                                                                  | Space for the title and the content; no spinner before 400 ms                                                                                                                        | The navigation                                                                                                                                                                                                                                                                                                                                     |
| Loading failed                                                           | What could not be loaded and a button to try again                                                                                                                                   | The rest of the page                                                                                                                                                                                                                                                                                                                               |
| Lesson, exam or profile not there                                        | That it does not exist or is no longer open, and a link to the course or the exams                                                                                                   | The navigation                                                                                                                                                                                                                                                                                                                                     |
| Waiting for a reply                                                      | The pressed button says that it is working and cannot be pressed again                                                                                                               | What was entered                                                                                                                                                                                                                                                                                                                                   |
| Registering, address already used                                        | That beside the address, and the way to sign in                                                                                                                                      | Name and address                                                                                                                                                                                                                                                                                                                                   |
| Registering, password not allowed                                        | The rule beside the password                                                                                                                                                         | Everything                                                                                                                                                                                                                                                                                                                                         |
| Signing in refused                                                       | That the address or the password is wrong, without saying which                                                                                                                      | The address                                                                                                                                                                                                                                                                                                                                        |
| Signing in after too many tries                                          | That there were too many tries, and to wait up to 15 minutes                                                                                                                         | Address and password                                                                                                                                                                                                                                                                                                                               |
| Reset link without its token                                             | That the link is not complete, and to open the whole link again or ask for a new one, without a form                                                                                 |                                                                                                                                                                                                                                                                                                                                                    |
| Reset link used, replaced or expired                                     | In place of the form: that it does not work, to ask whoever looks after the site for a new one, that a password just set with it may already work, and the way to sign in            |                                                                                                                                                                                                                                                                                                                                                    |
| Reset, password not allowed                                              | The rule beside the password                                                                                                                                                         | The password                                                                                                                                                                                                                                                                                                                                       |
| Reset, no reply                                                          | That it is not known whether the password changed, to sign in with the new one or try again, a button to try again and the way to sign in                                            | The password                                                                                                                                                                                                                                                                                                                                       |
| Reset link refused or no reply, while signed in                          | In place of the way to sign in: that signing out comes first, and a button to sign out; then the way to sign in                                                                      | The message, and after no reply the password                                                                                                                                                                                                                                                                                                       |
| Answer incomplete                                                        | The button stays usable; pressing it names the empty parts and moves there. A diagram or a list of dependencies with nothing added or marked counts as incomplete                    | The answer                                                                                                                                                                                                                                                                                                                                         |
| Answer with a part twice, or a relationship to a table that is not there | The button stays usable; pressing it names that part and moves there                                                                                                                 | The answer                                                                                                                                                                                                                                                                                                                                         |
| Lesson edited meanwhile                                                  | That the exercise or the cost of the hint changed, that nothing was counted or charged, and the new version                                                                          | Parts that still fit. A diagram or a list of dependencies that lacks a part the exercise now gives, in its place, or that shows gaps and now has another number of them in a list, starts over. An exercise changed to or from a peer review starts over. After a refused answer, the message above it takes focus unless the learner has moved on |
| Answer wrong                                                             | "ยังไม่ถูก" next to the button, with another try and the hints                                                                                                                          | The answer, ready to change                                                                                                                                                                                                                                                                                                                        |
| Answer right, first time                                                 | The points earned and the next step                                                                                                                                                  | The answer                                                                                                                                                                                                                                                                                                                                         |
| Answer right, again                                                      | That it is right, and that its points were given before                                                                                                                              | The answer                                                                                                                                                                                                                                                                                                                                         |
| Answer not sent, or no reply                                             | That it may not have arrived, and that sending it again is safe                                                                                                                      | The answer                                                                                                                                                                                                                                                                                                                                         |
| Hint                                                                     | A question with the cost and the points left after it, before anything is spent                                                                                                      | The answer                                                                                                                                                                                                                                                                                                                                         |
| Hint not affordable                                                      | The cost and the points the learner has                                                                                                                                              | The answer                                                                                                                                                                                                                                                                                                                                         |
| Hint not opened, or no reply                                             | That trying again never charges twice, and a button to try again                                                                                                                     | The answer                                                                                                                                                                                                                                                                                                                                         |
| Exam left or reloaded                                                    | The exam opens where it was                                                                                                                                                          | Answers, in this tab only                                                                                                                                                                                                                                                                                                                          |
| Exam submitted, no reply                                                 | That the result is unknown, and a button that sends the same attempt again                                                                                                           | Answers, until a result is found                                                                                                                                                                                                                                                                                                                   |
| Exam refused because of an answer                                        | That nothing was counted, and a link to the question that has to be corrected                                                                                                        | Every answer                                                                                                                                                                                                                                                                                                                                       |
| Exam refused after too many attempts                                     | That too many were sent within an hour, that nothing was counted, that the answers can be sent later, and a button that sends the same attempt again                                 | Every answer                                                                                                                                                                                                                                                                                                                                       |
| Exam changed meanwhile                                                   | That the questions changed, that nothing was counted, and a button to load them                                                                                                      | Answers that still fit                                                                                                                                                                                                                                                                                                                             |
| Lesson or activity withdrawn meanwhile                                   | That it does not exist, that an answer just sent was not counted, and a link to the course                                                                                           | The navigation                                                                                                                                                                                                                                                                                                                                     |
| Exam withdrawn or closed meanwhile                                       | That it is no longer open and that nothing was counted, and a link to the exams                                                                                                      |                                                                                                                                                                                                                                                                                                                                                    |
| Placement test already taken                                             | Its result                                                                                                                                                                           |                                                                                                                                                                                                                                                                                                                                                    |
| Final exam closed                                                        | Which topic exams are missing, each as a link, or that there are none yet                                                                                                            |                                                                                                                                                                                                                                                                                                                                                    |
| Peer review before the own diagram                                       | That the diagram activity comes first, as a link                                                                                                                                     |                                                                                                                                                                                                                                                                                                                                                    |
| Diagram to review is gone                                                | Another diagram, and a sentence that says so                                                                                                                                         |                                                                                                                                                                                                                                                                                                                                                    |
| Registering, signing in or a new name, no reply                          | That it may not have arrived, and a button to try again. When the account was created after all, the address is already used and the way to sign in is there                         | What was entered                                                                                                                                                                                                                                                                                                                                   |
| Creating something as an admin, no reply                                 | The site looks whether it was created and goes on if so. If not, or when it cannot look: that this is not known, and a button to try again, which looks first                        | What was entered                                                                                                                                                                                                                                                                                                                                   |
| Change of an admin refused                                               | Why, when the site knows it                                                                                                                                                          | What was entered                                                                                                                                                                                                                                                                                                                                   |
| Saving or publishing as an admin with parts that have to change          | How many, each as a link to its field, and the same beside the field until that part changes                                                                                         | What was entered                                                                                                                                                                                                                                                                                                                                   |
| Saving as an admin, no reply                                             | The site looks whether it was saved. If not, or when it cannot look: that this is not known, and to save again                                                                       | What was entered                                                                                                                                                                                                                                                                                                                                   |
| Saving as an admin, changed by somebody else meanwhile                   | That it cannot be saved from here and how to go on, the latest version in a new tab, and a button that drops the own edit after asking                                               | What was entered                                                                                                                                                                                                                                                                                                                                   |
| Leaving an admin page with something not saved                           | A question whether to leave without saving                                                                                                                                           | What was entered, unless the answer is to leave                                                                                                                                                                                                                                                                                                    |
| Choosing another kind for an exercise that is written in                 | A question that says that what was written goes                                                                                                                                      | What was entered, unless the answer is to change the kind                                                                                                                                                                                                                                                                                          |
| Deleting as an admin                                                     | A question that names what goes, and that it cannot be undone                                                                                                                        |                                                                                                                                                                                                                                                                                                                                                    |
| Publishing or withdrawing as an admin                                    | Publishing: at once, when everything is saved. Withdrawing: a question that says that learners no longer see it. Then what happened, and when no reply comes, that this is not known | What was entered                                                                                                                                                                                                                                                                                                                                   |
| Session ended                                                            | Sign in again, then back to the same page                                                                                                                                            | Exam answers of the same learner                                                                                                                                                                                                                                                                                                                   |
| Course without published lessons                                         | That there are no lessons yet                                                                                                                                                        | The navigation                                                                                                                                                                                                                                                                                                                                     |

- The client gives each exam attempt an ID before sending it, so sending it again shows the first result and never makes a second attempt.
- Exam answers in the tab belong to one learner. Signing out removes them, and another learner never sees them.
- A diagram for review is introduced as "ตรวจแผนภาพนี้". The site does not say that another learner drew it, because it can be a sample.

## Words

| Concept               | Thai             | Not                            |
| --------------------- | ---------------- | ------------------------------ |
| Course                | คอร์สเรียน         | ภาพรวมเนื้อหา                    |
| Topic                 | หัวข้อ             | กลุ่มเนื้อหา                       |
| Lesson                | บทเรียน           | เนื้อหา                          |
| Activity              | กิจกรรม           |                                |
| Hint                  | คำใบ้             |                                |
| Points                | แต้ม              | คะแนน, which is only for exams |
| Score                 | คะแนน            | แต้ม                            |
| Exam                  | แบบทดสอบ         | ข้อสอบ                          |
| Placement test        | แบบทดสอบก่อนเรียน  |                                |
| Topic exam            | แบบทดสอบท้ายหัวข้อ  |                                |
| Final exam            | แบบทดสอบท้ายคอร์ส  |                                |
| Badge                 | เหรียญตรา         | เหรียญ, which also means a coin |
| Leaderboard           | อันดับ             |                                |
| Database, table       | ฐานข้อมูล, ตาราง   |                                |
| Column, relationship  | คอลัมน์, ความสัมพันธ์ |                                |
| Admin                 | ผู้ดูแล             |                                |
| Content, all of it    | เนื้อหา            |                                |
| Key                   | คีย์               |                                |
| Functional dependency | dependency       | การขึ้นต่อกัน                      |
| Determinant           | ตัวกำหนด          |                                |
| Exercise              | แบบฝึกหัด          |                                |
| Decoy                 | ตัวหลอก           |                                |
| Sample diagram        | แผนภาพตัวอย่าง     |                                |

| Flaw                   | Thai                   |
| ---------------------- | ---------------------- |
| `MISSING_TABLE`        | ขาดตาราง               |
| `EXTRA_TABLE`          | มีตารางเกิน              |
| `MISSING_COLUMN`       | ขาดคอลัมน์               |
| `EXTRA_COLUMN`         | มีคอลัมน์เกิน              |
| `WRONG_KEY`            | กำหนดคีย์ผิด              |
| `MISSING_RELATIONSHIP` | ขาดความสัมพันธ์           |
| `EXTRA_RELATIONSHIP`   | มีความสัมพันธ์เกิน          |
| `WRONG_CARDINALITY`    | กำหนดชนิดของความสัมพันธ์ผิด |

- Buttons say what happens: ส่งคำตอบ, เปิดคำใบ้, เริ่มทำแบบทดสอบ, เริ่มบทเรียน, ทำกิจกรรมที่ 2. "เรียนต่อ" is only for something that was started.
- The site speaks plainly and politely, without ครับ or ค่ะ. A failed exam says "ยังไม่ผ่าน" and what to do next; it does not express sorrow.
- Primary key, Foreign key, ER Model and the names of normal forms stay in English, because learners meet them that way in tools.

## Visual language

The site should feel like a friendly camp: soft, light and a little playful, and calm where the learner reads or works.

### What it is based on

| Source                                                                                                         | What it says                                                                                         | What follows here                                                                                                                      |
| -------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| [Bar and Neta, 2006](https://www.academia.edu/74092885/Humans_Prefer_Curved_Visual_Objects)                    | People liked rounded objects more often than angular ones                                            | Round panels, fields and drawings                                                                                                      |
| [Plass and others, 2014](https://www.sciencedirect.com/science/article/abs/pii/S0959475213000273)              | In learning material, round shapes with a face improved mood; warm colors alone did not              | The logo's disks become a character with a face                                                                                        |
| [Brom and others, 2018](https://www.sciencedirect.com/science/article/abs/pii/S1747938X18302148)               | Across 33 samples, faces and pleasant colors helped learning; the effect on feelings is less certain | The studied faces were part of the material and ours stands beside it, so this inspired the character but does not prove that it helps |
| Front pages of Brilliant, Codédex, Duolingo, Headspace, Khan Academy, Mimo and Skooldio, seen in December 2026 | Four of the seven show a character; Brilliant and Duolingo use raised buttons on pale pages          | Pale surfaces, raised buttons, one character                                                                                           |

The studies were read as abstracts and summaries, and none of them tested this kind of site. Whether learners find it friendlier is still to be asked.

### Choices

- **Color:** cream pages, white panels for work, navy text. Pale blue fills the panel of the next step, the current place and supporting parts. Warm sand marks the story. Solid blue is for the main button and for what is chosen or done, such as a key, an option or a bar of progress. Orange marks the one next step and earned badges, nothing else.
- **Character:** the logo's stack of disks with a face, arms and legs. It appears on the welcome page, in the panel of the next step, beside the result of an answer or an exam, and where a list is empty. It smiles or thinks and is never sad or angry. It is hidden from screen readers, and the words beside it say everything.
- **Results:** a wrong answer stands on a pale red panel in red. A right one stands on the pale blue in navy with a green icon, because green text would be too light there.
- **Scene:** a tent and hills behind the character, only in the panel of the next step.
- **Progress:** each topic has a stack of three disks. The first is filled when a lesson is finished, the second when half of them are, and the third when all are. The count is always there in words. The panel of the next step shows one bar for each activity of the lesson instead.
- **Type:** Mitr for headings, buttons and controls, and Noto Sans Thai Looped for reading. Mitr has round ends. The other has looped letters like Sarabun, one of the typefaces of the first version. Both have an open license, and the site serves them itself. The name in the logo is a drawing. Page titles grow from `1.75rem` to `2.75rem` with the width. Lesson text is `1.125rem` with a line height of 1.8, which leaves room for Thai vowels and tone marks, and lines of at most `42rem`.
- **Surfaces:** panels are told apart by color and a wide, faint shadow, not by lines. Only controls have a border.
- **Corners:** `36px` for the panel of the next step, `28px` for other panels, `22px` for the parts inside, `18px` for the cards of a choice, `14px` for fields. Buttons, navigation and steps are pills.
- **Buttons:** a darker lower edge makes them look raised, and they sink when pressed.
- **Links and buttons:** what changes something is always a button. Underlined text is only for a link inside or below a text. A link to a page of work, such as เพิ่มหัวข้อ, has the shape of a pale button, and the way back at the top of a page has an arrow instead of a line.
- **Keys of a column:** PK and FK are checkboxes drawn as buttons. A chosen one is filled and has a check mark.
- **Motion:** only the sinking of a pressed button, which is skipped when the system asks for less motion.
- **Images:** the first version's 3D figures are not used.

### Colors measured

Contrast ratios by the WCAG 2 formula, rounded down. Text needs 4.5:1; borders of controls, icons and the focus outline need 3:1.

| Role                              | Color and background   | Ratio |
| --------------------------------- | ---------------------- | ----- |
| Text                              | `#2F4057` on `#FEFCF4` | 10.26 |
| Text on pale blue                 | `#2F4057` on `#D9EAFB` | 8.59  |
| Text on the story                 | `#2F4057` on `#FBF3DF` | 9.53  |
| Secondary text                    | `#566273` on `#FEFCF4` | 6.03  |
| Secondary text on light blue      | `#566273` on `#EAF3FC` | 5.52  |
| Links, focus outline              | `#005FB7` on `#FEFCF4` | 6.15  |
| Current place, focus on pale blue | `#005FB7` on `#D9EAFB` | 5.15  |
| Text on a blue button             | `#FFFFFF` on `#005FB7` | 6.32  |
| Text on orange                    | `#2F4057` on `#F2AE2E` | 5.45  |
| Right, icon                       | `#2B7A04` on `#FFFFFF` | 5.40  |
| Right, icon on pale blue          | `#2B7A04` on `#D9EAFB` | 4.40  |
| Wrong and failed                  | `#B3282B` on `#FDF0EC` | 5.79  |
| Border of a control on white      | `#6F87A3` on `#FFFFFF` | 3.70  |
| Border of a control on light blue | `#6F87A3` on `#EAF3FC` | 3.30  |

The orange and the lighter disks are too light for text on cream and are never used for it. There is one light theme, as before.

## Layout and accessibility

- Pages fit a width of 320px without sideways scrolling, also with text at 200%. Keys move below their column when there is no room beside it, and a chosen text is shown in full.
- Controls are at least 48px high.
- The focus outline is 3px of blue with a gap of 3px. A focused control is never left under the bottom navigation.
- A new page starts at the top. Going back or forward, or reloading, returns a page to where the learner left it once all of it has arrived, as far as it now reaches, unless they scrolled, touched the page, moved the focus or typed first.
- Focus moves to the title of a new page. While something loads again after a failure, its retry button says so and keeps the focus. Once it has loaded, the focus moves to the title if the whole page had failed, and stays at that part without scrolling if one part had failed. After a wrong answer it stays on the button, and the result is announced. After a right one it moves to the result. Whoever has moved on to a control outside the form or hint that a reply is about keeps the focus there.
- A closed dialog returns focus to the control that opened it.
- Right, wrong and locked are shown with words and an icon as well as color. The current place has a bar below its name, and screen readers hear it as current.

## Checks

| Start                                       | Action                                                 | Expected                                                             |
| ------------------------------------------- | ------------------------------------------------------ | -------------------------------------------------------------------- |
| New account                                 | Follow the orange button, and submit with the blue one | Placement test, result, first recommended lesson, its first activity |
| Placement test, one question half answered  | Submit                                                 | The review names that question, and that the test can be taken once  |
| Activity, keyboard only                     | Complete each of the seven kinds                       | Every kind can be answered                                           |
| Diagram from nothing, keyboard only         | Add two tables and a relationship, remove one          | Focus never gets lost                                                |
| Peer review of a right diagram              | Choose "ไม่พบข้อผิดพลาด"                                  | The answer is right                                                  |
| Any page at 390px, keyboard only            | Move through every control                             | None is hidden behind the bottom navigation                          |
| Placement test, the same table chosen twice | Submit                                                 | The review asks to correct that question, and nothing is sent        |
| Activity, wrong answer                      | Change one part, submit again                          | The rest of the answer is still there                                |
| Hint costs 20, learner has 30               | Open it, then reload                                   | The question said 10 would remain; 10 remain; the hint stays open    |
| Exam, five questions answered               | Reload the page                                        | The five answers and the current question are back                   |
| Exam submitted, connection lost after that  | Send the same attempt again                            | The saved result opens and there is one attempt                      |
| Exam edited while a learner answers         | Submit                                                 | Nothing is counted, and the new questions can be loaded              |
| Exam answers in the tab                     | Sign out, sign in as another learner                   | The answers are gone                                                 |
| Link to a lesson, signed out                | Register                                               | The lesson opens                                                     |
| Width 320px, text at 200%                   | Use a diagram with four tables                         | Everything can be read and changed                                   |

The browser tests cover these in Chromium, and the way through the course also in Firefox and in WebKit, the engine of Safari. Real phones, screen readers, the Thai wording and real learners still need checks by people.
