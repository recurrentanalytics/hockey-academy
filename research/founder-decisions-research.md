# Founder decisions research: real hockey data sources and AI backend options

Research date: 2026-12-06. Scope: "The Hockey Academy", a private, single-student, non-commercial study tool that runs locally.

This is a reading record, not legal advice. Every statement is tagged with how it was obtained.

## How to read the evidence tags

| Tag | Meaning |
| --- | --- |
| **READ-RAW** | I opened the source itself and read the raw text (git clone of the repository, or a docs page returned as raw markdown). Quotes are exact. |
| **READ-EXTRACT** | I opened the source page through the fetch tool, which returned an extraction of the page rather than the raw text. Quotes are the fragments the tool returned as verbatim; long sentences are split into consecutive fragments marked with ` / `. Re-read the page before relying on exact wording in a contract-like context. |
| **NOT OPENED** | I could not open the page. Nothing in the row counts as a finding. Where a search-engine result showed an excerpt, it is listed separately as an *unverified lead* and must not be cited. |

### Pages I could not open

The session's network refused these hosts (`getaddrinfo ENOTFOUND`) on every attempt, including after the session moved to an environment listed as unrestricted. A direct `curl` attempt was denied by the permission system and I did not work around it.

Refused: `www.nhl.com`, `edge.nhl.com`, `moneypuck.com`, `www.naturalstattrick.com`, `evolving-hockey.com`, `www.sports-reference.com`, `www.kaggle.com`, `www.thepwhl.com`, `www.stathletes.com`, `www.ida.liu.se` (LINHAC), `cran.r-project.org`. The fetch tool also declined `web.archive.org`.

Not attempted after those refusals: `api-web.nhle.com`, `api.nhle.com`, `www.hockey-reference.com`.

To close the gaps, these hosts need to be reachable by the fetch tool in a fresh session (the network change did not reach the fetch tool on this machine).

---

# Part 1: Real hockey data sources

## 1.1 Summary table

| # | Source | Data | Seasons / size | Format and access | Licence or terms (as read) | Redistribution | Sample in a private git repo? | Evidence |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 3 | **Stathletes Big Data Cup** (GitHub `bigdatacup`) | Event data with x/y: shots, goals, passes (with target x/y), incomplete passes, takeaways, puck recoveries, dump in/out, **zone entries** (Carried / Dumped / Played), faceoffs, penalties. Shifts (2024 onward). Broadcast-derived player tracking (2022 power plays; 2025 and 2026 full tracking incl. puck). | 2021 repo: 15 NWHL games (Jan to Feb 2021), 13 Olympic 2018 + NCAA games, 6 Olympic 2022 games. 2024 repo: 4 Canada vs USA women's games (Nov to Dec 2023). 2025 and 2026 repos: anonymised teams ("Team A"), data in GitHub release assets. | CSV in the repositories, or release assets. No key. | "Stathletes Public Data User Agreement" (`legal.md`) in every repository. No SPDX licence file. | Not addressed for the data itself. Research output may be shared publicly if "not used for profit". | Not expressly permitted and not expressly prohibited. Private non-profit study use fits the stated purpose. Safer pattern: fetch from GitHub at setup, keep `legal.md` and attribution next to any local copy. | READ-RAW |
| 5a | **SportsDataverse releases** (`sportsdataverse/sportsdataverse-data`, producers `fastRhockey-nhl-data`, `fastRhockey-pwhl-data`) | NHL play-by-play (full with shift changes, lite without), shifts, box scores, rosters, schedules; PWHL play-by-play, shifts, xG play-by-play. NHL xG model documented. | NHL: 16 seasons, 2010-11 through 2025-26, updated daily in season. PWHL: through season 2026. | GitHub release assets (parquet/csv/rds), R package `fastRhockey`, Python `sportsdataverse-py`. No key. | **CC BY 4.0** for the data, MIT for the `fastRhockey` code. The licence text itself limits its reach (see quotes). | Allowed with credit, as far as SportsDataverse's own rights go. | Yes with the credit line, as far as SportsDataverse's rights go. The underlying NHL / HockeyTech provider terms are explicitly not covered. | READ-RAW |
| 5b | **hockeyR / hockeyR-data** (`danmorse314`) | NHL play-by-play with `x`, `y`, `x_fixed`, `y_fixed`, `shot_distance`, `shot_angle`, `xg`; optional shift-change events. | 2010-11 through 2023-24 (files in repo); last commit 2024-06-25. | `.csv.gz` and `.rds` per season in the repo (about 18 to 75 MB each). | Package code: MIT. **The data repository has no licence file**, and its README states no terms. | Not stated. | Unclear. No licence was granted for the data files. Prefer 5a, which carries an explicit licence. | READ-RAW |
| 1 | **NHL public web API** (`api-web.nhle.com`, `api.nhle.com/stats/rest`) and NHL.com Terms of Service | Per community reference: play-by-play per game, shift charts, schedules, rosters, standings, NHL EDGE summary endpoints. | Not verified. | JSON over HTTPS, no key (per community reference). | **NHL.com Terms of Service not opened.** No official API documentation or API terms found. | Not verified. | Not verified. Do not bundle until the Terms are read. | NHL pages NOT OPENED; community reference READ-RAW |
| 2 | **MoneyPuck** shot data | Not verified from the page. | Not verified. | Not verified. | **Page not opened.** | Not verified. | Not verified. | NOT OPENED |
| 4a | **Natural Stat Trick** | Not verified. | Not verified. | Not verified. | **Page not opened.** | Not verified. | Not verified. | NOT OPENED |
| 4b | **Evolving-Hockey** | Not verified. | Not verified. | Not verified. | **Page not opened.** | Not verified. | Not verified. | NOT OPENED |
| 6 | **Kaggle "NHL Game Data"** (Martin Ellis) | Not verified. | Not verified. | Not verified. | **Page not opened.** | Not verified. | Not verified. | NOT OPENED |
| 7 | **PWHL / SHL / Liiga / DEL** league open data | PWHL data exists as a SportsDataverse release sourced from the "HockeyTech API" (see 5a). No league-published open data programme found for PWHL, SHL, Liiga or DEL. | See 5a for PWHL. | See 5a. | PWHL site terms **not opened**. No official SHL / Liiga / DEL open-data terms found. | Not verified. | Only via 5a, with the same caveat. | PWHL pages NOT OPENED |
| 8 | **NHL EDGE** | Not verified from the site. Community reference lists EDGE "team-detail", skater and goalie endpoints on `api-web.nhle.com` (rankings and summaries). | Not verified. | Not verified. | **Site not opened.** No EDGE-specific terms found. | Not verified. | Not verified. | NOT OPENED |
| 9 | **Hockey-Reference / Sports Reference** | Not verified. | Not verified. | Not verified. | **Policy page not opened.** | Not verified. | Not verified. | NOT OPENED |
| 10 | **LINHAC** student competition data (SHL / Sportlogiq) | Not verified. | Not verified. | Not verified. | **Page not opened.** | Not verified. | Not verified. | NOT OPENED |

## 1.2 What I actually read, with quotes

### (3) Stathletes Big Data Cup: READ-RAW

Repositories cloned and read on 2026-12-06:

| Repository | Last commit date | Contents I listed |
| --- | --- | --- |
| https://github.com/bigdatacup/Big-Data-Cup-2021 | 2022-05-27 | `hackathon_nwhl.csv` (26,882 rows, 15 games, 2021-01-23 to 2021-02-01, six NWHL teams), `hackathon_womens.csv` (24,002 rows, 13 games, 2018-02-11 to 2019-04-14, Olympic 2018 teams plus Clarkson and St. Lawrence), `pxp_womens_oly_2022_v2.csv` (10,609 rows, 6 games, 8 to 16 Feb 2022), `TrackingData/` (73 CSV files, about 30 MB), `legal.md`, tutorials |
| https://github.com/bigdatacup/Big-Data-Cup-2024 | 2024-02-16 | `BDC_2024_Womens_Data.csv` (7,459 rows, 4 games, Canada vs United States, 2023-11-08 to 2023-12-16), `BDC_2024_Womens_Shifts.csv` (3,342 rows), `legal.md` |
| https://github.com/bigdatacup/Big-Data-Cup-2025 | 2024-12-17 | `README.md`, `legal.md`, `rink_coords.png`; data is in the release tagged `Data` (the release page showed "Assets 12", the asset list did not load) |
| https://github.com/bigdatacup/Big-Data-Cup-2026 | 2026-03-04 | `README.md`, `legal.md`, `rink_coords.png`; data is in the release tagged `Data` (the release page showed "Assets 56", the asset list did not load) |

`Big-Data-Cup-2022` and `Big-Data-Cup-2023` do not exist as public repositories under that name (clone refused). The 2022 Olympic data sits in the 2021 repository.

Terms, quoted from `legal.md` (identical in the 2021 and 2024 repositories; the 2025 and 2026 versions drop the reference to the Ottawa conference):

> "Stathletes is making this data set publicly available to promote new research in the space and a deeper understanding of the game of hockey."

> "Any research that is produced from this dataset is free to be shared publicly, provided that said research is not used for profit."

> "Github access to Stathletes Data (the 'Service') is provided by Stathletes ('Stathletes') to any user (the 'User') who agrees to use the data according to the Terms and Conditions of this Agreement."

> "This Agreement governs the use of the Service. By using the Service the User will be bound by all terms making up this Agreement."

What the agreement does not say: it grants no explicit right to copy or redistribute the data files, and it contains no explicit prohibition either. It names no licence (no CC, no ODbL).

Data dictionary, quoted from the 2021 `README.md`:

> "X Coordinate (x-coordinate of where an event occurred on the ice, between 0 and 200)" and "Y Coordinate (y-coordinate of where an event occurred on the ice, between 0 and 85)"

> "Coordinates are always from the perspective of the eventing team"

> Zone Entry: "Attempts to move the puck into the offensive zone from the neutral zone" with "Detail 1: Entry Type (Carried, Dumped, Played)" and "Player 2: Targeted defender"

> Shot: "Detail 1: Shot Type (Deflection, Fan, Slapshot, Snapshot, Wrap around, Wristshot)", "Detail 3: Traffic (true or false)", "Detail 4: One timer (true or false)"

Counts I computed from the NWHL file: Puck Recovery 8,214; Play 7,249; Incomplete Play 3,430; Zone Entry 1,944; Shot 1,909; Dump In/Out 1,863; Takeaway 1,207; Faceoff Win 846; Penalty Taken 144; Goal 76.

Limits I observed:

- There is no "zone exit" event type. Exits would have to be derived from pass, carry and dump coordinates.
- The 2022 Olympic file uses a different column layout from the other files (`x_coord`, `event_successful`, `situation_type`).
- 2025 and 2026: the README says coordinates run "between -100 and 100" (x) and "between -42.5 and 42.5" (y), "from the perspective of the camera", and teams and players are IDs ("Team A"). Tracking rows cover players and puck with "Rink Location X (Feet), Rink Location Y (Feet)".
- 2022 tracking, from `TrackingData/README.md`: "The dataset contains 34 power plays from 6 2022 international women's hockey games." and "Only players within the field of view of the broadcast camera are visible at any given time".

### (5a) SportsDataverse / fastRhockey: READ-RAW

Repositories read on 2026-12-06: https://github.com/sportsdataverse/sportsdataverse-data (last commit 2026-12-05), https://github.com/sportsdataverse/fastRhockey-nhl-data (2026-12-06), https://github.com/sportsdataverse/fastRhockey-pwhl-data (2026-12-05), https://github.com/sportsdataverse/fastRhockey (2026-12-05), https://github.com/sportsdataverse/fastRhockey-data (2026-09-01, archived).

Licence, quoted from the README "License" section of `sportsdataverse-data` (same text in the NHL and PWHL data repositories; each `LICENSE` file begins "Attribution 4.0 International"):

> "The data in this repository and its releases is licensed under the Creative Commons Attribution 4.0 International license (CC BY 4.0); see LICENSE. You may share and adapt it for any purpose, including commercially, as long as you give credit. Suggested credit: "Data: SportsDataverse (sportsdataverse.org), CC BY 4.0.""

> "The license covers SportsDataverse's rights in the data: how it was collected, cleaned, joined and modeled. It doesn't grant rights a source holds itself, such as league or team names and logos or a provider's own terms, and it doesn't cover betting lines or odds that appear in the data."

Code licence, from the `fastRhockey` README: "`fastRhockey` is released under the MIT License".

Coverage, quoted from the `fastRhockey-nhl-data` README:

> "`nhl_pbp_full` | NHL play-by-play data (full, includes shifts)" and "`nhl_pbp_lite` | NHL play-by-play data (lite, no shift CHANGE events)"

> "Loaded 13,553,239 play-by-play rows across 16 seasons (2010-2011 through 2025-2026)"

The release list in `sportsdataverse-data` names, among others, `nhl_pbp_full`, `nhl_pbp_lite`, `nhl_shifts`, `nhl_schedules`, `pwhl_pbp`, `pwhl_shifts`, `pwhl_xg_pbp`. The PWHL repository states its source as "HockeyTech API" and the NHL repository as "NHL API".

The archived `fastRhockey-data` repository (MIT licence file) holds legacy PHF (formerly NWHL) box score and play-by-play data and says of itself: "ARCHIVE — this repository is not maintained."

I did not download a release asset, so the exact column list of `nhl_pbp_lite` (for example the name of the coordinate columns) is not verified here.

### (5b) hockeyR and hockeyR-data: READ-RAW

https://github.com/danmorse314/hockeyR (last commit 2024-03-14): `LICENSE.md` is the MIT License, "Copyright (c) 2021 hockeyR authors". The `DESCRIPTION` file says: "Various functions to scrape hockey play-by-play data from the <https://www.nhl.com/>. It also contains functions to scrape data from <https://www.hockey-reference.com/>".

From the README:

> "The available data goes back to the 2010-2011 season as of now, as the NHL JSON source used for this scraper doesn't include detailed play-by-play prior to that."

> "The variables `x_fixed` and `y_fixed` are transformations of the `x` and `y` event coordinates such that the home team is always shooting to the right and the away team is always shooting to the left."

> "every unblocked shot in the play-by-play data now has an `xg` value"

https://github.com/danmorse314/hockeyR-data (last commit 2024-06-25): the full file list contains no `LICENSE` file. The README consists of one paragraph: "A data repository for NHL play-by-play data scraped using hockeyR. Automatically updates each night at midnight with the day's games during the season." Files run from `play_by_play_2010_11` to `play_by_play_2023_24`.

### (1) NHL web API: community reference READ-RAW, NHL pages NOT OPENED

https://github.com/Zmalski/NHL-API-Reference (MIT, last commit 2025-11-07) describes itself as "an unofficial reference for the NHL APIs" and says: "there appears to be *two* primary sources for official NHL APIs. (api-web.nhle.com and api.nhle.com/stats/rest)". It documents `GET /v1/gamecenter/{game-id}/play-by-play` ("Retrieve play-by-play information for a specific game", "Response: JSON format"), a "Get Shift Charts" endpoint under `https://api.nhle.com/stats/rest`, and an "NHL Edge Data" section with endpoints such as `/v1/edge/team-detail/{team-id}/{season}/{game-type}` ("Retrieve team-based ranking for NHL Edge data").

This is a third-party description. I did not call the API and did not read any NHL page. I found no NHL-published API documentation or API-specific terms.

## 1.3 Unverified leads from search-engine excerpts (pages not opened, do not cite)

These are what a web search displayed for pages I could not open. They indicate where to look and what to expect. They are not findings.

| Source | URL to open | What the search excerpt indicated |
| --- | --- | --- |
| NHL.com Terms of Service | https://www.nhl.com/info/terms-of-service | A "Last Updated" date of October 29, 2025; access for personal, non-commercial, informational use; a prohibited-conduct item on "unauthorized spidering, scraping, or harvesting of content or information". |
| MoneyPuck data page | https://moneypuck.com/data.htm | Downloads free for non-commercial use; a request to credit MoneyPuck.com wherever the data is an input; other uses by email; non-approved scraping blocked. Shot files as CSV inside zip, "124 attributes for each shot", an all-seasons file "2007-2025 Seasons" with 2,079,359 shots and a 2025-2026 file. Saved shots, missed shots and goals included, blocked shots excluded. Two searches returned different shot counts, so the page has changed over time. |
| Natural Stat Trick | https://www.naturalstattrick.com/scraping.php | A scraping policy that allows automated traffic only on a data subdomain with a key, with rate limits of 80 page loads in 5 minutes and 180 in 1 hour. No general terms of use text surfaced. |
| Evolving-Hockey | https://evolving-hockey.com/terms-of-use/ and https://evolving-hockey.com/tos/ | A "Prohibited Distribution" section; material "only for your personal use"; no passing data to third parties apart from a narrow exception with credit and a link; CSV downloads at a paid tier via Patreon. |
| Sports Reference | https://www.sports-reference.com/data_use.html, https://www.sports-reference.com/bot-traffic.html, https://www.sports-reference.com/termsofuse.html | No aggressive spidering; no websites or tools built from scraped data and no generative-AI training without permission; a limit of twenty requests per minute on most sites; custom data only for a minimum of $5,000; sharing with credit encouraged, building a competing database prohibited. |
| Kaggle "NHL Game Data" | https://www.kaggle.com/datasets/martinellis/nhl-game-data | Licence field shown as "Other (specified in description)". The description text, table list and coordinate columns did not surface. |
| PWHL Terms of Use | https://www.thepwhl.com/en/terms-of-use | One copy for "personal, non-commercial home use"; a prohibited-use list including "(xi) use automated scripts" (excerpt cut off). |
| NHL EDGE | https://www.nhl.com/news/nhl-edge-launches-website-for-puck-and-player-tracking-data | The site shows summarised tracking metrics from the 2021-22 season on, not raw feeds. No EDGE-specific terms surfaced. |
| LINHAC student competition | https://www.ida.liu.se/research/sportsanalytics/LINHAC/LINHAC26/studentcompetition.html | Data "can only be used for this competition and cannot be distributed"; student teams register by email; earlier editions credit the SHL and Sportlogiq. |
| SHL / Liiga / DEL | none found | No league-run open data programme surfaced, only commercial feeds (Sportradar, EliteProspects API and others) and an old unofficial `open-shl` client. |
| Other candidates surfaced | https://www.frdr-dfdr.ca/repo/dataset/0adc52fb-61b7-472e-be69-43475c756e72, https://github.com/opensport/hockey.db, https://datasets.simula.no/hockeyai/ | An NHL play-by-play set described as CC BY-NC-ND 4.0; a public-domain NHL schema project; computer-vision image datasets from SHL broadcasts. None checked. |

## 1.4 Recommendation ranking for a private educational tool

Ranking criteria: (a) how clean the terms are on the evidence actually read, (b) teaching value for shot maps, xG and zone-entry study.

| Rank | Source | Why | Conditions |
| --- | --- | --- | --- |
| 1 | **Stathletes Big Data Cup** | The only source read that contains zone entries with entry type and targeted defender, passes with origin and target coordinates, and shots with traffic and one-timer flags. Published by the data owner under its own user agreement for research and understanding of the game. Small enough for a student to inspect by hand (4 to 15 games per file). | Non-profit use only. Keep `legal.md` and a Stathletes credit with the data. Prefer download-at-setup over committing the CSVs, because the agreement grants no explicit copy right. Women's and anonymised games only, so no NHL names. No zone-exit events. |
| 2 | **SportsDataverse releases** (`nhl_pbp_lite`, `nhl_shifts`, `pwhl_pbp`, `pwhl_xg_pbp`) | The only NHL-scale source read that carries an explicit open licence (CC BY 4.0) and a ready credit line. 16 seasons of play-by-play plus shifts support shot maps and xG modelling at realistic scale. | Show the credit "Data: SportsDataverse (sportsdataverse.org), CC BY 4.0." The licence states it does not cover "a provider's own terms", and the NHL terms could not be read. For bundling, keep the sample small (a few games) and revisit after reading the NHL Terms. Column names not yet verified. |
| 3 | **MoneyPuck shots** | By reputation and by the search excerpt the richest ready-made xG table (per-shot features and a model value). | Unverified. Open `moneypuck.com/data.htm` and record the terms sentence before any use. Expect a credit requirement and a non-commercial limit. Do not bundle before reading. |
| 4 | **NHL web API, called live** | Current games, play-by-play with coordinates and shift charts, no key. | No API terms exist that I could find, and the site Terms were not read. If used at all, fetch on the student's own machine for personal viewing and do not store a redistributable copy. |
| Not recommended | hockeyR-data, Kaggle (Ellis), Natural Stat Trick, Evolving-Hockey, Hockey-Reference, NHL EDGE, LINHAC | hockeyR-data has no licence and is superseded by rank 2. The others are unverified, and every excerpt points to personal-use-only, anti-scraping or competition-only terms, or to aggregates without coordinates. | Open and read before reconsidering. |

Practical reading for the founder: start with rank 1 for the zone-entry and passing lessons and rank 2 for shot maps and xG. Between them they cover the stated pedagogy without relying on any page I could not read.

---

# Part 2: AI backend options

All Anthropic pages below were opened on 2026-12-06.

## 2.1 (a) Claude API pay-per-use: model ids and prices

Sources: https://platform.claude.com/docs/en/about-claude/pricing and https://platform.claude.com/docs/en/about-claude/models/overview (both READ-RAW, no page date shown). "All prices are in USD." "MTok: Million tokens."

Current lineup ("Latest models" table):

| Model | Claude API ID | Input / MTok | Output / MTok | Cache hit / MTok | Batch input / output | Context / max output |
| --- | --- | --- | --- | --- | --- | --- |
| Claude Fable 5.2 | `claude-fable-5-2` | $8 | $40 | $0.20 | $4 / $20 | 1M / 128K |
| Claude Opus 5.5 | `claude-opus-5-5` | $4 | $20 | $0.20 | $2 / $10 | 1M / 128K |
| Claude Sonnet 5.5 | `claude-sonnet-5-5` | $2 | $10 | $0.10 | $1 / $5 | 1M / 128K |
| Claude Haiku 5.5, prompts up to 100,000 tokens | `claude-haiku-5-5` | $0.10 | $0.50 | $0.01 | $0.05 / $0.25 | 1M / 128K |
| Claude Haiku 5.5, prompts over 100,000 tokens | `claude-haiku-5-5` | $0.50 | $2.50 | $0.05 | $0.25 / $1.25 | 1M / 128K |

Older models still listed on the pricing page with prices (ids not re-verified here): Claude Fable 5.1 and Fable 5 ($10 / $50), Claude Opus 5, 4.8, 4.7, 4.6, 4.5 ($5 / $25), Claude Sonnet 5 ($2 / $10), Claude Sonnet 4.6 ($3 / $15), Claude Haiku 4.5 ($1 / $5). Claude Mythos 5.2 is listed at Fable 5.2 prices with "limited availability".

Quotes that affect a budget:

> "If you're unsure which model to use, start with Claude Opus 5.5 for most workloads."

> "The Batch API allows asynchronous processing of large volumes of requests with a 50 percent discount on both input and output tokens."

> "Claude 4.7 and later models and Claude Mythos Preview use a newer tokenizer ... This tokenizer produces approximately 30% more tokens for the same text."

> "The Claude API has no free tier or self-serve trial, and new accounts don't include free credits." ... "The minimum purchase is $5 USD."

Illustrative arithmetic only (my assumption of 3,000 input and 1,500 output tokens for one rubric-graded essay, thinking tokens not counted, nothing measured): Opus 5.5 about $0.042, Sonnet 5.5 about $0.021, Haiku 5.5 about $0.001 per essay. Thinking is billed as output and will raise real figures.

## 2.1 (b) Calling a local Claude Code CLI from a local app

### Technical capability: documented

Source: https://code.claude.com/docs/en/headless (READ-RAW).

> "To run Claude Code in non-interactive mode, pass `-p` with your prompt and the CLI options you need"

> "`json`: structured JSON with result, session ID, and metadata"

> "To get output conforming to a specific schema, use `--output-format json` with `--json-schema` and a JSON Schema definition."

Source: https://code.claude.com/docs/en/agent-sdk/overview (READ-RAW):

> "To drive the same agent loop from a language other than Python or TypeScript, run the CLI as a subprocess with the `-p` flag and `--output-format json`."

Which credential a non-interactive run uses, from https://code.claude.com/docs/en/authentication (READ-RAW), "Authentication precedence":

> "`ANTHROPIC_API_KEY` environment variable. ... In non-interactive mode (`-p`), the key is always used when present."

> "`CLAUDE_CODE_OAUTH_TOKEN` environment variable. A long-lived OAuth token generated by `claude setup-token`. Use this for CI pipelines and scripts where browser login isn't available."

> "Subscription OAuth credentials from `/login`. This is the default for Claude Pro, Max, Ultra, Team, and Enterprise users."

> "This token authenticates with your Claude subscription and requires a Pro, Max, Ultra, Team, or Enterprise plan."

Two documented limits on that path, from the headless page:

> "Set `ANTHROPIC_API_KEY` before running it, because bare mode doesn't use your subscription login"

> "`--bare` is the recommended mode for scripted and SDK calls that don't need hooks, and will become the default for `-p` in a future release."

The Agent SDK quickstart (https://code.claude.com/docs/en/agent-sdk/quickstart, READ-RAW) documents only API-key and cloud-provider authentication: "Get an API key from the Claude Console, then set it as an environment variable".

### What the terms and docs say about using a subscription login this way

| # | Statement | Source and date |
| --- | --- | --- |
| A | "when you're signed in with your Claude plan, the Claude Agent SDK and `claude -p` still draw from your subscription limits." (October 7, 2026 update) | https://support.claude.com/en/articles/15036540-use-the-claude-agent-sdk-with-your-claude-plan, page dated October 30, 2026. READ-EXTRACT |
| B | "We've paused the previously-announced changes to Claude Agent SDK usage." (June 15, 2026 update; the tool summarised the next sentence as: for now, Agent SDK, `claude -p` and third-party app usage still draw from subscription limits) | Same article. READ-EXTRACT |
| C | "Advertised usage limits for Pro, Max, and Ultra plans assume ordinary, individual usage of Claude Code and the Agent SDK." | https://code.claude.com/docs/en/legal-and-compliance, no date shown. READ-RAW |
| D | "**OAuth authentication** is intended exclusively for purchasers of Claude Free, Pro, Max, Ultra, Team, and Enterprise subscription plans and is designed to support ordinary use of Claude Code and other native Anthropic applications." | Same page. READ-RAW |
| E | "**Developers** building products or services that interact with Claude's capabilities, including those using the Agent SDK, should use API key authentication through Claude Console or a supported cloud provider. Anthropic does not permit third-party developers to offer Claude.ai login into their own applications, or to route requests through Free, Pro, Max, or Ultra plan credentials on behalf of their users. Moreover, developers may not collect, store, or intermediate Claude.ai credentials or session tokens — sign-in to a Claude account must complete through Anthropic's own flow." | Same page. READ-RAW |
| F | "Nor does it prevent an end user from signing in to the unmodified Claude Code binary with their own Claude subscription" | Same page. READ-RAW |
| G | "Anthropic reserves the right to take measures to enforce these restrictions and may do so without prior notice." and "For questions about permitted authentication methods for your use case, please contact sales." | Same page. READ-RAW |
| H | "Unless previously approved, Anthropic does not allow third party developers to offer claude.ai login or rate limits for their products, including agents built on the Claude Agent SDK. Use the API key authentication methods described in the Quickstart instead." | https://code.claude.com/docs/en/agent-sdk/overview (same note in the quickstart). READ-RAW |
| I | "Use of the Claude Agent SDK is governed by Anthropic's Commercial Terms of Service, including when you use it to power products and services that you make available to your own customers and end users" | Agent SDK overview, "License and terms". READ-RAW |
| J | Prohibited use: "Except when you are accessing our Services via an Anthropic API Key or where we otherwise explicitly permit it," / "to access the Services through automated or non-human means, whether through a bot, script, or otherwise." | https://www.anthropic.com/legal/consumer-terms, Section 3, "Effective: Oct 8, 2025". READ-EXTRACT |
| K | "You may not share your Account login information, Anthropic API key, or Account credentials with anyone else." and "You also may not make your Account available to anyone else." | Consumer Terms, Section 2. READ-EXTRACT |
| L | "You must be at least 18 years old or the minimum age required to consent to use the Services in your location," / "whichever is higher." | Consumer Terms. READ-EXTRACT |
| M | Do Not Abuse Our Platform: "Resell, proxy, or otherwise provide access to Claude through unauthorized means," / "including services that route requests through consumer subscriptions" / "or misrepresent the product or client being used" | https://www.anthropic.com/legal/aup, effective Nov 12, 2026. READ-EXTRACT |
| N | High-risk use cases, Education and credentials: "grading an exam or assessment that determines admission, graduation, licensure, or certification" / "(outside of multiple-choice testing)". Requirements for such cases: "A qualified person must meaningfully review" / "a High-risk AI Recommendation" and the individual "must be clearly told that AI was used to produce it." | Same AUP. READ-EXTRACT |
| O | API credits: "Claude Max, Ultra, and Team plans include monthly credits for the Claude API." Monthly amount "$100 USD (Max), $200 USD (Ultra)". Covers "Claude API, Claude Managed Agents, the Claude Agent SDK, and playground"; "Doesn't cover: Claude Code, extra usage in the Claude apps". "Free, Pro, and Enterprise plans aren't eligible." "Usage is never charged to your Claude plan." | https://platform.claude.com/docs/en/about-claude/api-credits-for-subscribers. READ-RAW |
| P | "API credits cover `claude -p` and the Claude Agent SDK when you run them yourself with an API key" | https://support.claude.com/en/articles/17154008-monthly-api-credits-for-max-ultra-and-team-plans, "Updated over 2 weeks ago". READ-EXTRACT |

### What the text supports, and where it stops

Supported by the text:

1. A local app can invoke `claude -p --output-format json` as a subprocess. This is documented.
2. When the person is signed in with a Pro or Max plan, `claude -p` and the Agent SDK currently draw from that plan's limits (A, B). The legal page describes plan limits as assuming "ordinary, individual usage of Claude Code and the Agent SDK" (C). Anthropic documents `claude setup-token` for "scripts".
3. The explicit prohibitions are aimed at "third-party developers" who offer Claude.ai login in their applications, route requests through plan credentials "on behalf of their users", or resell or proxy access (E, H, M).
4. Developers "building products or services" are told they "should use API key authentication" (E), and the Agent SDK documentation only describes API-key setup.

Not stated anywhere I read:

- No sentence says in so many words that a subscriber's own local personal application may call `claude -p` under the subscription login. No sentence prohibits it either. The subscriber's own tool on the subscriber's own machine, calling the unmodified `claude` binary, is not a "third-party developer" acting "on behalf of their users" on a plain reading, and (F) preserves the end user's own sign-in. Whether Anthropic counts that as "ordinary, individual usage" is a matter of their interpretation. I do not conclude that it is expressly permitted.
- The Consumer Terms clause (J) bars automated access "except ... where we otherwise explicitly permit it". The `claude -p` documentation and statement (A) are the candidates for that explicit permission. The Consumer Terms page itself does not mention Claude Code.

Points that change the answer:

- **Who the student is.** If the student is the subscriber, the usage is the subscriber's own. If the student is another person, the app would be passing that person's requests through the subscriber's plan. (K) and (M) then become directly relevant, and if the student is under 18, (L) as well. On the API-key route the Commercial Terms apply instead; I did not read them in this session, so the rules for end users and minors under those terms are unverified.
- **Stability.** (B) says the change to Agent SDK usage on plans is "paused", and the headless page says `--bare`, which ignores the subscription login, "will become the default for `-p` in a future release". A subscription-backed integration can stop working without a terms change.
- **Grading.** (N) covers grading that "determines admission, graduation, licensure, or certification". Formative feedback in a private study tool does not determine any of those on its face. If the grades ever feed a real credential decision, the human-review and disclosure requirements apply.

## 2.2 Recommendations

| Option | Fit for the Academy | Cost basis | Terms position on the evidence read |
| --- | --- | --- | --- |
| **1. Claude API with an API key** (Console organization) | Cleanest. Works from any language, supports structured outputs for rubric scores and the Batch API for non-urgent grading. | Pay per token at the table above. Minimum credit purchase $5. | Unambiguous: this is the route Anthropic tells developers to use (E, H). |
| **2. API key funded by plan credits** (only if the founder has Max or Ultra) | Same code as option 1. | $100 per month of API credits on Max, $200 on Ultra, no rollover, requests stop when the credits run out unless more are bought (O). Not available on Pro. | Same as option 1. Covers `claude -p` and the Agent SDK when run with that API key (P). |
| **3. `claude -p` under the subscription login** | Works today with no extra cost for a subscriber who is also the student. | Draws from plan usage limits (A). | Not expressly prohibited for the subscriber's own individual use, not expressly permitted for a custom app, and exposed to the "paused" change and the `--bare` default. Not suitable if the student is someone other than the subscriber. |

Suggested decision: build the LLM layer against the Claude API with an API key (option 1, or option 2 if a Max plan exists), and keep the AI features optional as planned so the tool works offline. Treat option 3 as a convenience for the founder's own experiments, behind the same interface, not as the product's backend. Model choice is the founder's cost decision: the docs recommend starting with `claude-opus-5-5`; `claude-sonnet-5-5` halves the price and `claude-haiku-5-5` is far cheaper again, and a small graded sample of real essays would show whether rubric agreement holds on the cheaper models.

---

# Open uncertainties

1. **NHL.com Terms of Service not read.** Everything that depends on NHL-origin data (NHL API, SportsDataverse NHL releases, hockeyR-data, Kaggle, MoneyPuck) carries this gap. The CC BY 4.0 grant from SportsDataverse expressly does not cover the provider's own terms.
2. **MoneyPuck, Natural Stat Trick, Evolving-Hockey, Sports Reference, Kaggle, PWHL, NHL EDGE and LINHAC pages not read.** Section 1.3 lists leads only.
3. **Big Data Cup agreement is silent on copying the data files.** It neither grants nor forbids redistribution. Bundling in a private repository is a judgement call; download-at-setup avoids it. Stathletes could be asked directly.
4. **Big Data Cup 2025 and 2026 release assets not listed.** Game counts and file sizes for those two years are unverified.
5. **SportsDataverse column names not verified.** No release asset was downloaded.
6. **Consumer Terms and Usage Policy quotes are extraction fragments.** The fetch tool would not return those pages verbatim in full. The docs pages (`code.claude.com`, `platform.claude.com`) were read raw.
7. **Commercial Terms of Service not read.** They govern the API-key route and the Agent SDK.
8. **Subscription route depends on an interpretation and on a paused policy change.** A written answer from Anthropic (the legal page points to "contact sales") would settle whether a personal local app calling `claude -p` counts as ordinary individual usage.
9. **Identity and age of the student** decide whether clauses K, L and M matter. This is a fact about the product I was not given.
10. **Prices and model ids are as shown on 2026-12-06.** The pricing page defers to https://claude.com/pricing for "the most current pricing information", which I did not open.
