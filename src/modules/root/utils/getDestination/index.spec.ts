import { describe, expect, it } from 'vitest';

describe('getDestination()', async () => {
  const { default: getDestination } = await import('.');

  it.each([
    ['a page', '/lessons/design-1'],
    [
      'a page with a query and a part',
      '/lessons/design-1/activities/a1?x=1#top',
    ],
  ])('should return %s of the site', (_case, path) => {
    const search = `?${new URLSearchParams({ destination: path })}`;

    expect(getDestination(search)).toBe(path);
  });

  it.each([
    ['there is no query', ''],
    ['it is empty', '?destination='],
    ['it is a full address', '?destination=https%3A%2F%2Fexample.com%2F'],
    ['it is a script', '?destination=javascript%3Aalert(1)'],
    ['it names another host', '?destination=%2F%2Fexample.com'],
    ['a backslash names another host', '?destination=%2F%5Cexample.com'],
    ['dots name another host', '?destination=%2F.%2F%2Fexample.com'],
    ['a tab names another host', '?destination=%2F%09%2Fexample.com'],
    ['it is a relative path', '?destination=course'],
    ['it cannot be read as an address', '?destination=%2F%2F%5B'],
    ['a backslash makes it unreadable', '?destination=%2F%5C%5B'],
  ])('should return nothing when %s', (_case, search) => {
    expect(getDestination(search)).toBeUndefined();
  });
});
