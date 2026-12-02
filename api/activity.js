const username = "vaibhav-buildz";
const githubApi = "https://api.github.com";
const minute = 60_000;
const cache = new Map();
const eventLabels = {
  PushEvent: "Pushed changes to",
  PullRequestEvent: "Worked on a pull request in",
  IssuesEvent: "Worked on an issue in",
  IssueCommentEvent: "Commented in",
  CreateEvent: "Created a Git reference in",
  ReleaseEvent: "Published a release in",
};

async function request(url, options = {}) {
  const response = await fetch(url, { signal: AbortSignal.timeout(7000), ...options });
  if (!response.ok) throw new Error(`Upstream status ${response.status}`);
  return response;
}

function count(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

function parseCalendar(html) {
  const tooltips = new Map();
  for (const [, id, label] of html.matchAll(/<tool-tip\b[^>]*\bfor="(contribution-day-component-[^"]+)"[^>]*>\s*((?:No|[\d,]+) contributions?)\s+on\b/g)) {
    const value = label.split(" ")[0];
    tooltips.set(id, value === "No" ? 0 : Number(value.replaceAll(",", "")));
  }

  const cells = new Map();
  for (const [cell] of html.matchAll(/<td\b[^>]*\bclass="[^"]*\bContributionCalendar-day\b[^"]*"[^>]*>/g)) {
    const date = cell.match(/\bdata-date="(\d{4}-\d{2}-\d{2})"/)?.[1];
    const id = cell.match(/\bid="(contribution-day-component-[^"]+)"/)?.[1];
    const level = cell.match(/\bdata-level="([0-4])"/)?.[1];
    if (date && id && level !== undefined) cells.set(date, { date, count: tooltips.get(id), level: Number(level) });
  }

  const days = [...cells.values()].sort((a, b) => a.date.localeCompare(b.date)).slice(-365);
  const oneDay = 86_400_000;
  if (days.length !== 365 || days.some((day, i) => !count(day.count) ||
      (i > 0 && Date.parse(day.date) - Date.parse(days[i - 1].date) !== oneDay))) {
    throw new Error("Incomplete GitHub calendar");
  }
  return { days, total: days.reduce((sum, day) => sum + day.count, 0) };
}

async function githubCalendar() {
  const response = await request(`https://github.com/users/${username}/contributions`, {
    headers: { "Accept-Language": "en-US,en;q=0.9" },
  });
  return parseCalendar(await response.text());
}

async function githubRepos() {
  const response = await request(`${githubApi}/users/${username}`);
  const { public_repos: total } = await response.json();
  if (!count(total)) throw new Error("Invalid GitHub repository count");
  return total;
}

async function githubEvents() {
  const response = await request(`${githubApi}/users/${username}/events/public?per_page=30`);
  const events = await response.json();
  if (!Array.isArray(events)) throw new Error("Invalid GitHub event feed");
  return events.filter(event => Object.hasOwn(eventLabels, event.type) &&
    /^[\w.-]+\/[\w.-]+$/.test(event.repo?.name || "") &&
    Number.isFinite(Date.parse(event.created_at)))
    .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
    .slice(0, 5)
    .map(event => ({
      action: eventLabels[event.type],
      repo: event.repo.name,
      date: event.created_at,
    }));
}

async function leetcodeStats() {
  const response = await request("https://leetcode.com/graphql/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      query: "query ProfileStats($username: String!) { matchedUser(username: $username) { submitStatsGlobal { acSubmissionNum { difficulty count } } } }",
      variables: { username },
    }),
  });
  const { data } = await response.json();
  const entries = data?.matchedUser?.submitStatsGlobal?.acSubmissionNum;
  if (!Array.isArray(entries)) throw new Error("Invalid LeetCode profile statistics");
  const stats = {};
  for (const { difficulty, count: total } of entries) {
    if (["All", "Easy", "Medium", "Hard"].includes(difficulty) && count(total)) {
      stats[difficulty.toLowerCase()] = total;
    }
  }
  if (!Object.keys(stats).length) throw new Error("LeetCode metrics missing");
  return stats;
}

async function cached(key, loader) {
  const entry = cache.get(key) || {};
  if (Date.now() < (entry.retryAt || 0)) return entry.result;
  if (entry.pending) return entry.pending;
  cache.set(key, entry);
  entry.pending = (async () => {
    try {
      entry.result = { data: await loader(), checkedAt: new Date().toISOString() };
      entry.retryAt = Date.now() + 15 * minute;
    } catch {
      const previous = entry.result;
      entry.result = previous?.checkedAt && Date.now() - Date.parse(previous.checkedAt) < 24 * 60 * minute
        ? { ...previous, stale: true }
        : null;
      entry.retryAt = Date.now() + minute;
    } finally {
      entry.pending = null;
    }
    return entry.result;
  })();
  return entry.pending;
}

module.exports = async function activity(req, res) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    res.statusCode = 405;
    return res.end(JSON.stringify({ error: "Method not allowed" }));
  }
  const [calendar, repositories, events, leetcode] = await Promise.all([
    cached("calendar", githubCalendar),
    cached("repositories", githubRepos),
    cached("events", githubEvents),
    cached("leetcode", leetcodeStats),
  ]);
  const results = [calendar, repositories, events, leetcode];
  const complete = results.every(result => result && !result.stale);
  res.setHeader("Cache-Control", complete
    ? "public, max-age=60, s-maxage=900, stale-while-revalidate=60"
    : "public, max-age=0, s-maxage=60");
  if (results.every(result => !result)) res.statusCode = 503;
  return res.end(JSON.stringify({ github: { calendar, repositories, events }, leetcode }));
};
