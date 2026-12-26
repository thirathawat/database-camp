import { describe, expect, it } from 'vitest';

describe('toPictureDiagram()', async () => {
  const { default: toPictureDiagram } = await import('.');

  it.each([
    ['ONE_TO_MANY', 'ONE_TO_MANY'],
    ['', ''],
    ['SEVERAL', ''],
  ])('should show the cardinality "%s" as "%s"', (cardinality, shown) => {
    const tables = [{ name: 'course', columns: [] }];

    expect(
      toPictureDiagram({
        tables,
        relationships: [{ from: 'course', to: 'room', cardinality }],
      }),
    ).toEqual({
      tables,
      relationships: [{ from: 'course', to: 'room', cardinality: shown }],
    });
  });
});
