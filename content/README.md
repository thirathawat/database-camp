# Starting content

The Thai content of a new site. Each file is one document in the JSON form of `internal/coursejson`, and the file name is the document's ID.

| Directory  | What is there                                                                  |
| ---------- | ------------------------------------------------------------------------------ |
| `topics/`  | 7 topics                                                                       |
| `lessons/` | 17 lessons with 46 activities                                                  |
| `exams/`   | The placement test (25 questions), 7 topic exams (6 each), the final exam (14) |

| Order | Topic                   | Lessons |
| ----- | ----------------------- | ------- |
| 1     | `relational-database`   | 3       |
| 2     | `er-model`              | 2       |
| 3     | `database-design`       | 3       |
| 4     | `data-dictionary`       | 2       |
| 5     | `data-anomaly`          | 2       |
| 6     | `functional-dependency` | 2       |
| 7     | `normalization`         | 3       |

The activities use all seven kinds of exercise: multiple choice 11, matching 9, completion 7, diagram 7, grouping 5, functional dependencies 4, peer review 3.

## How it is loaded

Run `databasecamp seed` in the root of the repository, or `databasecamp seed FOLDER` for another folder. It works only on a database without topics, lessons and exams, checks everything before it writes, and publishes all lessons and exams. After that the content is changed on the site, under จัดการ, or through the admin API, not by editing these files.

## What was checked

Every file decodes and keeps every field through a round trip, the whole set passes `Library.Seed` with in-memory stores, every exercise grades its own solution as right, and each peer review has exactly one sample without flaws. These checks do not judge the facts, the wording or whether a story allows a second reasonable answer.

## Changed from the first version

Texts recovered from the first version were reused. Spelling was corrected throughout, and images, videos and HTML were removed. "All of the above" and "none of the above" options were replaced with concrete ones, because options are shown sorted by text.

Changes of substance in the placement test (question ID: change):

| Question                                | Change                                                                                                                                                |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `file-based-limit`                      | The wrong option "unrelated people can access the data" can also be true of files, so it was replaced. The right option now says why formats matter   |
| `judge-a-relationship`                  | The option about how much data each relation needs from the other could also be right, so it was replaced                                             |
| `inside-out-approach`                   | The answer was "Entity, Attribute, Relationship" as an order. Inside-out starts from the core entities and spreads outward, so the question asks that |
| `cause-of-redundancy`                   | "Many identical relations" also causes redundancy, so the wrong options were replaced                                                                 |
| `normal-form-fact`                      | The answer was "1NF is not 2NF", which is false. It is now "a table in 1NF may not be in 2NF"                                                         |
| `student-dependency`, `full-dependency` | The stories now say which values can repeat, so that only one option holds                                                                            |
| `not-in-entity-dictionary`              | "The event that creates the entity" is now "Occurrence"                                                                                               |
| `first-normal-form-table`               | New, so that normalization has two questions                                                                                                          |

Changes in the other recovered activities:

- The noodle shop completion is a question of the relational database topic exam, with its sentences reworded so that each blank has one answer.
- The two matching and dependency activities that needed a picture were rewritten without it.
- The teacher dependencies were wrong (names do not determine an ID, and one dependency was partial). They were replaced.
- The multi-branch hotel used the room number as a key, although two branches can have the same number. The room now has `room_id`, and the stay refers to it.
- The hospital relationships activity now has a `record_id` and shows all columns.
- The hospital entity and attribute activities and the two-table hotel entity activity were not used.
- Two badge names were respelled: "เทพแห่ง ER Model" and "ผู้พิชิต Database Camp".

## What a person still has to review

- **Thai wording:** all of it was written without a second reader.
- **Facts against what is taught:** definitions, keys, dependencies, normal forms and multiplicity were compared with published university slides, most of them based on Connolly and Begg, and every marked answer was worked out again. The book itself was not at hand. Compare the order of steps in top-down and bottom-up design and the parts of the three data dictionaries with the course's own source if there is one.
- **Occurrence:** in that book, the Occurrence of an entity in the data dictionary links it to other entities. Ours follows the first version of the course, where it is how or when the entity occurs and links to other entities belong to the relationship dictionary. The lesson `entity-and-relationship-dictionary` and the question `not-in-entity-dictionary` depend on this.
- **One right answer:** read each diagram and dependency story as a learner and look for a second reasonable design, especially the multi-branch hotel, the library loan and the clinic.
- **Difficulty and points:** points (10 to 50) and hint costs are estimates. No learner has tried the exercises.
- **Size on a phone:** the multi-branch hotel is a five-table diagram built from nothing.
- **Placement test:** all 25 questions are multiple choice. Database design, data dictionary and data anomaly have three each, functional dependency and normalization two, so these five topics are recommended only when every answer is wrong.
