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

## Tools
Direct `curl` to the open web is blocked in the build container. Use the WebSearch tool and the WebFetch tool
(or a `web-fetch` subagent). PDFs fetched by WebFetch are saved locally and can be read page by page.
