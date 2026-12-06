# Source verification protocol

Nothing in the Academy cites a work, a rule or a number that has not passed this protocol.
The files in `research/verified/` are the single source for the Research Library.

## Method
1. Search the web for the work (publisher page, DOI landing page, PubMed, conference site, author page, Google Books / WorldCat for books).
2. Open a primary or bibliographic page and read it. Record only what that page shows.
3. Write the finding (1–3 sentences) ONLY from text you actually read (abstract, paper, publisher description). No memory, no inference.
4. If the citation given to you is wrong (year, authors, venue, title), record the correct one, set `status: "corrected"` and explain in `correctionNote`.
5. If you cannot find reliable evidence the work exists, set `status: "not_found"`. A not_found work is never cited. Never guess a DOI, page range or volume: leave the field empty instead.
6. Numbers (speeds, shift lengths, friction coefficients, percentages) are recorded exactly as the source states them, with population and sample, and a short verbatim quote (max ~25 words).

## Reference record (`refs_*.json` is a JSON array of these)
```json
{
  "id": "firstauthor-year-keyword",
  "status": "verified | corrected | not_found",
  "type": "journal-article | conference-paper | book | book-chapter | report | thesis | web",
  "authors": ["Family, Given"],
  "year": 2012,
  "title": "",
  "venue": "journal, conference or publisher",
  "volume": "", "issue": "", "pages": "",
  "doi": "", "url": "stable URL",
  "abstractRead": true,
  "accessLevel": "full-text | abstract | bibliographic-only",
  "finding": "1–3 sentences, only from what was read",
  "measured": [
    { "quantity": "", "value": "", "population": "", "sample": "", "quote": "" }
  ],
  "correctionNote": "",
  "verifiedVia": ["URLs actually opened"],
  "topics": ["kebab-case tags"]
}
```

## Rule / fact record (`rules_facts.json` is a JSON array of these)
```json
{
  "id": "nhl.rink.length",
  "kind": "regulation | history",
  "league": "NHL | IIHF | —",
  "edition": "e.g. 2025-26 or 2024/25 (the edition actually read)",
  "rule": "rule number as printed, e.g. 1.2",
  "subject": "short label",
  "value": 200, "unit": "ft",
  "statement": "one sentence in our words",
  "quote": "short verbatim quote from the rulebook / source",
  "url": "where it was read",
  "status": "verified | not_found",
  "note": "ambiguities, edition differences"
}
```
`value`/`unit` only when the fact is a single number. For history facts `rule` is empty and `url` points to the reliable source.

## Almanac record (`almanac_*.json` is a JSON array of these)
Leagues and competitions for the Almanac. Source order: the league's own site, the federation or IIHF, a reputable news
outlet; an encyclopedia only when none of these states the fact, and the source's kind is recorded so the reader sees it.
Every fact is `{ "value", "quote", "url" }`, the quote verbatim (max ~25 words) from the page opened; an unknown fact is `null`.
Team lists name the season they were read for, because they age.
```json
{
  "id": "kebab-case", "status": "verified | partial | not_found",
  "name": "", "abbr": "", "countries": [""], "region": "north-america | europe | asia | oceania | africa | latin-america | international",
  "sex": "men | women | mixed",
  "kind": "professional | semi-professional | amateur | junior | college | club-competition | national-team-tournament",
  "tier": 1, "active": true,
  "founded": { "value": "", "quote": "", "url": "" }, "ended": null,
  "championship": { "value": "", "quote": "", "url": "" },
  "teams": { "count": 0, "season": "", "names": [""], "quote": "", "url": "" },
  "governingBody": null,
  "summary": "1–2 sentences, only from what was read",
  "sources": [ { "url": "", "kind": "official | federation | news | encyclopedia | other" } ],
  "notes": ""
}
```
`verified` requires at least founded and championship; otherwise `partial`. `src/content/almanac.ts` validates the records.

## Tools
Direct `curl` to the open web is blocked in the build container. Use the WebSearch tool and the WebFetch tool
(or a `web-fetch` subagent). PDFs fetched by WebFetch are saved locally and can be read page by page.
