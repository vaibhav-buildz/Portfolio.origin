async function loadDeveloperActivity() {
  const response = await fetch("/api/activity", { signal: AbortSignal.timeout(12_000) });
  if (!response.ok) throw new Error("Activity unavailable");
  return response.json();
}

const activityDashboard = document.getElementById("activity");

if (activityDashboard) {
  const number = new Intl.NumberFormat("en");
  const month = new Intl.DateTimeFormat("en", { month: "short", timeZone: "UTC" });
  const date = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });
  const dateTime = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" });
  const github = activityDashboard.querySelector("[data-github]");
  const leetcode = activityDashboard.querySelector("[data-leetcode]");
  const dashboardGrid = activityDashboard.querySelector(".activity-dashboard");
  const calendarTemplate = activityDashboard.querySelector("#activity-calendar-template");
  const difficulties = [["easy", "Easy"], ["medium", "Medium"], ["hard", "Hard"]];

  function metric(list, label, value, { prefix = "", suffix = "" } = {}) {
    if (!Number.isSafeInteger(value) || value < 0) return;
    const item = document.createElement("div");
    const name = document.createElement("dt");
    const count = document.createElement("dd");
    name.textContent = label;
    count.textContent = prefix + number.format(value) + suffix;
    if (prefix === "#") count.className = "activity-metric-rank";
    item.append(name, count);
    list.append(item);
  }

  function renderCalendar(provider, calendar, unit, heading) {
    const { days, total } = calendar;
    const panel = calendarTemplate.content.firstElementChild.cloneNode(true);
    const grid = panel.querySelector(".activity-heatmap");
    const months = panel.querySelector(".activity-months");
    const scrollArea = panel.querySelector(".activity-calendar-scroll");
    scrollArea.setAttribute("aria-label", heading);
    const start = new Date(days[0].date).getUTCDay();
    let previousMonth = "";
    let previousColumn = -4;
    for (const [index, day] of days.entries()) {
      const position = start + index;
      const column = Math.floor(position / 7) + 1;
      const currentMonth = month.format(new Date(day.date));
      if (currentMonth !== previousMonth && column - previousColumn >= 4) {
        const label = document.createElement("span");
        label.style.gridColumn = column;
        label.textContent = currentMonth;
        months.append(label);
        previousColumn = column;
      }
      previousMonth = currentMonth;
      const cell = document.createElement("span");
      cell.className = "activity-day";
      cell.dataset.level = day.level;
      cell.style.gridColumn = column;
      cell.style.gridRow = position % 7 + 1;
      cell.title = `${date.format(new Date(day.date))} · ${number.format(day.count)} ${unit}`;
      grid.append(cell);
    }
    panel.querySelector("figcaption").textContent =
      `${number.format(total)} ${unit} from ${date.format(new Date(days[0].date))} to ${date.format(new Date(days.at(-1).date))}.`;
    provider.querySelector("[data-activity-calendar]").append(panel);

    const hint = panel.querySelector(".activity-scroll-hint");
    function updateVisibleMonths() {
      const bounds = scrollArea.getBoundingClientRect();
      hint.hidden = scrollArea.scrollWidth <= scrollArea.clientWidth;
      for (const label of months.children) {
        const rect = label.getBoundingClientRect();
        label.classList.toggle("is-clipped", rect.left < bounds.left - 1 || rect.right > bounds.right + 1);
      }
    }
    scrollArea.scrollLeft = scrollArea.scrollWidth;
    scrollArea.addEventListener("scroll", updateVisibleMonths, { passive: true });
    new ResizeObserver(updateVisibleMonths).observe(scrollArea);
    document.fonts.ready.then(updateVisibleMonths);
    updateVisibleMonths();
  }

  function renderRecent(provider, events, emptyMessage) {
    const panel = provider.querySelector(".activity-recent");
    const list = panel.querySelector("ul");
    for (const event of events) {
      const item = document.createElement("li");
      const summary = document.createElement("div");
      const link = document.createElement("a");
      const time = document.createElement("time");
      link.href = event.href;
      link.textContent = event.label;
      time.dateTime = event.date;
      time.textContent = date.format(new Date(event.date));
      if (event.action) summary.append(event.action + " ");
      summary.append(link);
      item.append(summary, time);
      list.append(item);
    }
    if (events.length === 0) {
      const item = document.createElement("li");
      item.textContent = emptyMessage;
      list.append(item);
    }
    panel.hidden = false;
  }

  function renderSolved(stats, metrics) {
    const panel = leetcode.querySelector(".activity-solved");
    const legend = panel.querySelector(".activity-difficulties");
    const segments = difficulties.map(([key]) => stats[key]);
    if (!Number.isSafeInteger(stats.all) || segments.some(value => !Number.isSafeInteger(value) || value < 0) ||
        segments.reduce((sum, value) => sum + value, 0) !== stats.all) {
      metric(metrics, "Problems solved", stats.all);
      difficulties.forEach(([key, label]) => metric(metrics, label, stats[key]));
      return;
    }

    let offset = 0;
    let selected;
    const controls = difficulties.map(([key, label]) => {
      const arc = panel.querySelector(`circle[data-difficulty="${key}"]`);
      const share = stats.all === 0 ? 0 : 100 * stats[key] / stats.all;
      arc.setAttribute("stroke-dasharray", share + " " + (100 - share));
      arc.setAttribute("stroke-dashoffset", -offset);
      offset += share;

      const button = document.createElement("button");
      const name = document.createElement("span");
      const solved = document.createElement("strong");
      button.type = "button";
      button.dataset.difficulty = key;
      name.textContent = label;
      solved.textContent = number.format(stats[key]);
      button.append(name, solved);
      button.addEventListener("click", () => select(selected === key ? undefined : key));
      legend.append(button);
      return { key, arc, button };
    });
    function select(key) {
      selected = key;
      panel.querySelector(".activity-solved-total strong").textContent = number.format(stats[key ?? "all"]);
      panel.querySelector(".activity-solved-total span").textContent =
        key ? difficulties.find(([difficulty]) => difficulty === key)[1] + " solved" : "Total solved";
      for (const control of controls) {
        control.arc.classList.toggle("is-muted", Boolean(key && key !== control.key));
        control.button.setAttribute("aria-pressed", String(key === control.key));
      }
    }
    select();
    panel.hidden = false;
  }

  function renderLeetcode(stats) {
    const metrics = leetcode.querySelector("dl");
    renderSolved(stats, metrics);
    metric(metrics, "Active days · past year", stats.calendar?.activeDays);
    metric(metrics, "Longest streak · past year", stats.calendar?.maxStreak, { suffix: " days" });
    metric(metrics, "Total submissions", stats.totalSubmissions);
    metric(metrics, "Global ranking", stats.ranking, { prefix: "#" });
    if (stats.calendar) renderCalendar(leetcode, stats.calendar, "submissions", "LeetCode submission heatmap");
  }

  function renderUpdated(provider, results) {
    const latest = Math.max(...results.map(result => Date.parse(result?.checkedAt)).filter(Number.isFinite));
    if (!Number.isFinite(latest)) return;
    const footer = provider.querySelector(".activity-panel-footer");
    const time = footer.querySelector("time");
    const checkedAt = new Date(latest);
    time.dateTime = checkedAt.toISOString();
    time.textContent = dateTime.format(checkedAt);
    footer.hidden = false;
  }

  function status(panel, results, provider) {
    const indicator = panel.querySelector("[role=status]");
    if (results.every(result => !result)) {
      indicator.textContent = `${provider} activity is temporarily unavailable.`;
    } else if (results.some(result => result?.stale)) {
      indicator.textContent = "Some stats are from the last successful refresh.";
    } else {
      indicator.hidden = true;
    }
  }

  async function renderActivity() {
    try {
      const data = await loadDeveloperActivity();
      const { calendar, repositories, events } = data.github;
      const ghMetrics = github.querySelector("dl");
      metric(ghMetrics, "Contributions · past year", calendar?.data.total);
      metric(ghMetrics, "Public repositories", repositories?.data);
      if (calendar) renderCalendar(github, calendar.data, "contributions", "GitHub contribution heatmap");
      const githubEntries = events?.data;
      const leetcodeEntries = data.leetcode?.data.recent;
      const sharedCount = githubEntries?.length && leetcodeEntries?.length
        ? Math.min(githubEntries.length, leetcodeEntries.length)
        : undefined;
      const shownGithub = sharedCount ? githubEntries.slice(0, sharedCount) : githubEntries;
      const shownLeetcode = sharedCount ? leetcodeEntries.slice(0, sharedCount) : leetcodeEntries;
      const listRows = Math.max(shownGithub ? Math.max(1, shownGithub.length) : 0,
        shownLeetcode ? Math.max(1, shownLeetcode.length) : 0);
      dashboardGrid.style.setProperty("--activity-entry-count", listRows);

      if (shownGithub) renderRecent(github, shownGithub.map(event => ({
        href: `https://github.com/${event.repo}`,
        label: event.repo,
        action: event.action,
        date: event.date,
      })), "No recent public development events in GitHub’s feed.");
      renderUpdated(github, [calendar, repositories, events]);
      status(github, [calendar, repositories, events], "GitHub");

      if (data.leetcode) {
        renderLeetcode(data.leetcode.data);
        if (shownLeetcode) renderRecent(leetcode, shownLeetcode.map(entry => ({
          href: `https://leetcode.com/problems/${entry.slug}/`,
          label: entry.title,
          date: entry.date,
        })), "No recent accepted submissions in LeetCode’s feed.");
        renderUpdated(leetcode, [data.leetcode]);
      }
      status(leetcode, [data.leetcode], "LeetCode");
    } catch {
      status(github, [null], "GitHub");
      status(leetcode, [null], "LeetCode");
    }
  }

  renderActivity();
}
