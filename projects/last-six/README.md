# Last Six · A cricket drill built from match data

[Try it live](https://winterlabs.srv1165436.hstgr.cloud/last-six/) · [Watch the 52-second demo](https://winterlabs.srv1165436.hstgr.cloud/last-six/watch.html) · [Source and tests](https://github.com/ayushozha/winter-labs-2026/tree/main/projects/last-six)

## The coaching question

What should the batting pair practice with 60 runs needed from 36 balls? The scoreboard can tell you ten runs per over. A coach also wants examples of how teams got there and how the exercise changes with fewer wickets.

Last Six finds IPL chases with a similar equation at the end of over 14. Open a finish to replay the last overs, share the selection, print a practice sheet or log an attempt in the nets. The practice log recalculates the remaining runs, wickets and next over’s pace.

## Try the comparison

1. Start with 60 runs and six wickets in hand. Among 131 comparable games, the chasing side won 69. Choose **−2 wickets**. With the same run target and fewer wickets the count is 10 wins in 44.
2. Reset and open the Bengaluru versus Mumbai match on 10 May 2026. The chasing side needed 57. In the 16th over they scored 13 and lost two wickets. They needed 15 from the final over and scored all 15.
3. Select **Start drill**. Log eight runs without loss, then 13 with two wickets. In the 60-run exercise the new target is 39 from 24 with four wickets in hand. Undo an over to try another finish. Print the sheet for a second attempt.

## How matches qualify

The source contains 1,243 IPL games from 2008 through 2026. The extractor retains 1,128 completed, unadjusted, six-ball-over matches whose chase reached over 15. It removes 25 ties or no-results, 23 adjusted results, 10 nonstandard targets, 54 early finishes and three records with unusual over lengths.

Each eligible match within five runs and one wicket of the selected equation counts once. The app reports actual win and loss counts, suppresses percentages for fewer than 20 matches and lets coaches restrict seasons. Changing the date range to 2022 onward gives 23 wins in 36 for the opening scenario. The differences show how season choice changes the comparison. They cannot isolate the effect of wickets or predict the next result.

## Data and checks

Contains information from [Cricsheet](https://cricsheet.org/downloads/), available under the [ODC Attribution License](https://opendatacommons.org/licenses/by/1-0/). The extracted dataset filters matches and totals runs, legal balls and wickets by over, without player names. The test suite reconstructs all 1,128 results, checks 1,500 practice equations and exercises invalid inputs, the print layout, replays and an unavailable archive. The share link contains the scenario and open match. Practice scores stay in memory.

## How the project was made

At Ayush Ojha’s request, OpenAI Codex designed, implemented and tested the project and wrote the walkthrough. OpenAI ImageGen supplied a design reference. The app uses plain JavaScript and an offline Python preparation script. Barlow Condensed, Inter and IBM Plex Mono come from Fontsource with their licenses. The film combines real app screens with original animation in [Motion Studio](https://github.com/sarupurisailalith/motion-studio) and synthetic speech from OpenAI Sound. Winter Labs provides shared camera, testing and deployment tools.

## Reproduce it

Run node --test games.test.mjs from this directory. The original application source in this folder has an MIT license. The Cricsheet-derived JSON uses ODC-By 1.0. Fonts retain their own licenses. No commercial affiliation with the league or teams is implied.

To reproduce the data, download the [IPL JSON archive](https://cricsheet.org/downloads/ipl_json.zip) and run python aggregate.py PATH_TO_ZIP using Python 3.12. Check the archive SHA-256 in data/finishes.json. The source can receive revisions. Keep the checked-in version to reproduce this exact drill set. A later version with changed counts requires inspecting the changes and updating fixtures and the documented sample size.

From the repository root run npm run build and serve dist. Run npm test and python test/flows.py last-six with Chromium, Playwright and pypdf available. The standalone project also works over a local HTTP server. The demonstration link uses the hosted build.
