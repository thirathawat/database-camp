import { readdirSync, readFileSync } from 'node:fs';

export interface Diagram {
  tables: {
    name: string;
    columns: { name: string; isPrimaryKey: boolean; isForeignKey: boolean }[];
  }[];
  relationships: {
    from: string;
    to: string;
    cardinality: 'ONE_TO_ONE' | 'ONE_TO_MANY' | 'MANY_TO_MANY';
  }[];
}

interface Term {
  text: string;
  isGiven: boolean;
}

/** An exercise as it is authored, with its solution. */
export type Exercise =
  | {
      kind: 'MULTIPLE_CHOICE';
      options: { id: string; text: string; isCorrect: boolean }[];
    }
  | {
      kind: 'MATCHING';
      pairs: { left: string; right: string }[];
      decoys: string[];
    }
  | {
      kind: 'COMPLETION';
      blanks: { id: string; before: string; after: string; text: string }[];
      decoys: string[];
    }
  | { kind: 'GROUPING'; groups: { name: string; items: string[] }[] }
  | {
      kind: 'FUNCTIONAL_DEPENDENCIES';
      dependencies: { determinants: Term[]; dependent: Term }[];
      decoys: string[];
      showsGaps: boolean;
    }
  | {
      kind: 'DIAGRAM';
      solution: Diagram;
      given: Diagram;
      decoyTables: string[];
      decoyColumns: string[];
      showsGaps: boolean;
    }
  | {
      kind: 'PEER_REVIEW';
      diagramActivityId: string;
      samples: { id: string; diagram: Diagram }[];
    };

export interface Activity {
  id: string;
  title: string;
  story: string;
  prompt: string;
  points: number;
  exercise: Exercise;
  hints: { id: string; text: string; cost: number }[];
}

export interface Lesson {
  topicId: string;
  title: string;
  text: string;
  videoUrl: string;
  position: number;
  activities: Activity[];
}

export interface Question {
  id: string;
  topicId: string;
  story: string;
  prompt: string;
  exercise: Exercise;
}

export interface Exam {
  kind: 'PLACEMENT' | 'TOPIC' | 'FINAL';
  topicId: string;
  title: string;
  instruction: string;
  badge: { name: string };
  questions: Question[];
}

export interface Topic {
  title: string;
  summary: string;
  position: number;
}

/** The documents of one folder of `content/`, by their IDs. */
function readFolder<Content>(folder: string): Map<string, Content> {
  const path = new URL(`../content/${folder}/`, import.meta.url);
  return new Map(
    readdirSync(path).map((file) => [
      file.replace(/\.json$/, ''),
      JSON.parse(readFileSync(new URL(file, path), 'utf8')) as Content,
    ]),
  );
}

export const topics = readFolder<Topic>('topics');
export const lessons = readFolder<Lesson>('lessons');
export const exams = readFolder<Exam>('exams');

function read<Content>(documents: Map<string, Content>, id: string): Content {
  const content = documents.get(id);
  if (!content) {
    throw new Error(`content/ has no document "${id}"`);
  }
  return content;
}

export const readLesson = (id: string): Lesson => read(lessons, id);
export const readExam = (id: string): Exam => read(exams, id);

export function readActivity(lessonId: string, activityId: string): Activity {
  const activity = readLesson(lessonId).activities.find(
    ({ id }) => id === activityId,
  );
  if (!activity) {
    throw new Error(`lesson "${lessonId}" has no activity "${activityId}"`);
  }
  return activity;
}

export const topicExamIds = [...exams]
  .filter(([, exam]) => exam.kind === 'TOPIC')
  .map(([id]) => id);
