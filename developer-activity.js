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
  const github = activityDashboard.querySelector("[data-github]");
  const leetcode = activityDashboard.querySelector("[data-leetcode]");

  function metric(list, label, value) {
    if (!Number.isSafeInteger(value) || value < 0) return;
    const item = document.createElement("div");
    const name = document.createElement("dt");
    const count = document.createElement("dd");
    name.textContent = label;
    count.textContent = number.format(value);
    item.append(name, count);
    list.append(item);
  }

  function renderCalendar(calendar) {
    const { days, total } = calendar;
    const panel = github.querySelector(".activity-calendar");
    const grid = panel.querySelector(".activity-heatmap");
    const months = panel.querySelector(".activity-months");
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
      cell.title = `${date.format(new Date(day.date))} · ${number.format(day.count)} contributions`;
      grid.append(cell);
    }
    panel.querySelector("figcaption").textContent =
      `${number.format(total)} contributions from ${date.format(new Date(days[0].date))} to ${date.format(new Date(days.at(-1).date))}.`;
    panel.hidden = false;
    const scrollArea = panel.querySelector(".activity-calendar-scroll");
    if (scrollArea.scrollWidth > scrollArea.clientWidth) {
      scrollArea.scrollLeft = scrollArea.scrollWidth;
      panel.querySelector(".activity-scroll-hint").hidden = false;
    }
  }

  function renderEvents(events) {
    const panel = github.querySelector(".activity-recent");
    const list = panel.querySelector("ul");
    for (const event of events) {
      const item = document.createElement("li");
      const link = document.createElement("a");
      const time = document.createElement("time");
      link.href = `https://github.com/${event.repo}`;
      link.textContent = event.repo;
      time.dateTime = event.date;
      time.textContent = date.format(new Date(event.date));
      item.append(event.action + " ", link, time);
      list.append(item);
    }
    if (events.length === 0) {
      const item = document.createElement("li");
      item.textContent = "No recent public development events in GitHub’s feed.";
      list.append(item);
    }
    panel.hidden = false;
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
      if (calendar) renderCalendar(calendar.data);
      if (events) renderEvents(events.data);
      status(github, [calendar, repositories, events], "GitHub");

      const lcMetrics = leetcode.querySelector("dl");
      const solved = data.leetcode?.data;
      metric(lcMetrics, "Problems solved", solved?.all);
      metric(lcMetrics, "Easy", solved?.easy);
      metric(lcMetrics, "Medium", solved?.medium);
      metric(lcMetrics, "Hard", solved?.hard);
      status(leetcode, [data.leetcode], "LeetCode");
    } catch {
      status(github, [null], "GitHub");
      status(leetcode, [null], "LeetCode");
    }
  }

  renderActivity();
}
