# Atrangi Portfolio

Vaibhav Yadav’s portfolio, built with HTML, CSS, and JavaScript.

## Features

- **Developer Activity:** A GitHub contribution heatmap, public development activity, and LeetCode progress.
- **Terminal résumé:** Run `activity`, `projects`, `skills`, or `help`.
- **Portfolio:** Selected projects, skills, certificates, and a downloadable résumé.

## Local Development

To run this project locally:

Run `npx vercel dev` to serve the site and its same-origin `/api/activity` function. A static-only preview can display the portfolio and profile links, while the activity stats require the function.

The function reads GitHub’s public contribution calendar and REST API, plus LeetCode’s profile GraphQL endpoint. Successful responses are cached for 15 minutes. Individual metrics are omitted if their source fails and no recent cached result is available. The LeetCode panel omits SQL totals because the profile response does not provide a verified SQL-only count.
