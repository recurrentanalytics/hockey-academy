import { describe, it, expect } from 'vitest';
import { COURSES, LESSONS, TASKS, CONCEPTS } from './index.ts';
import { REFERENCES, RULE_FACTS } from './library.ts';
import { validateContent } from './validate.ts';
import { DESTINATIONS } from '../app/destinations.ts';

describe('academic content obeys the integrity rules', () => {
  it('has no issues', () => {
    const issues = validateContent({
      courses: COURSES, lessons: LESSONS, tasks: TASKS, concepts: CONCEPTS,
      references: REFERENCES, ruleFacts: RULE_FACTS, destinations: DESTINATIONS.map((d) => d.id),
    });
    expect(issues.map((i) => `${i.where}: ${i.problem}`)).toEqual([]);
  });
});
