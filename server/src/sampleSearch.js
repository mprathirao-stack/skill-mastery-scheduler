import recorded from "../fixtures/sample-search.json" with { type: "json" };

/**
 * Sample mode (SEARCH_MODE=sample): returns one real search, recorded earlier, instead of
 * calling SearXNG. Lets anyone run the app in a minute without installing a search engine.
 * Whatever skill is typed, the results are the recorded ones; the response says so.
 */
export function sampleSearch() {
  return {
    itemGroups: [recorded.queries.certification, recorded.queries.course],
    sample: { skill: recorded.skill, recordedOn: recorded.recordedOn },
  };
}
