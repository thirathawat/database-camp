const port = '4185';

export const SITE_URL = `http://localhost:${port}`;

/** Of the server under test and of the commands that prepare its database. */
export const SERVER_ENVIRONMENT = {
  PORT: port,
  WEB_DIR: 'dist',
  ALLOW_HTTP: 'true',
  MONGODB_URI: process.env.TEST_MONGODB_URI ?? 'mongodb://127.0.0.1:27017',
  MONGODB_DATABASE: 'databasecamp_e2e',
};
