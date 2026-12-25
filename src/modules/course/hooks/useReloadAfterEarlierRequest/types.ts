export interface UseReloadAfterEarlierRequestParams {
  /** What is open; another one looks again at what is under way. */
  pageKey?: string;
  /** Loads the page again; absent while there is nothing to load again. */
  onReload?: () => void;
}
