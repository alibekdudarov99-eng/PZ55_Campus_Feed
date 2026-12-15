const list = document.querySelector("#list");
const status = document.querySelector("#status");
const count = document.querySelector("#count");
const reload = document.querySelector("#reload");
const importantOnly = document.querySelector("#important-only");

let allItems = [];

function makeCard(item) {
  const card = document.createElement("article");
  card.className = "item";

  const meta = document.createElement("div");
  meta.className = "meta";

  const badge = document.createElement("span");
  badge.className = "pill";
  badge.textContent = item.category;

  const date = document.createElement("time");
  date.dateTime = item.date;
  date.textContent = item.date;

  const title = document.createElement("h3");
  title.textContent = item.title;

  const desc = document.createElement("p");
  desc.textContent = item.description;

  meta.append(badge, date);
  card.append(meta, title, desc);
  return card;
}

function renderAnnouncements() {
  list.replaceChildren();

  const isOnlyImportant = importantOnly ? importantOnly.checked : false;

  const visibleItems = isOnlyImportant
    ? allItems.filter(
        (item) =>
          Boolean(item.important) ||
          String(item.category).toLowerCase().includes("важн")
      )
    : allItems;
  const cards = visibleItems.map((item) => makeCard(item));
  list.append(...cards);
  count.textContent = visibleItems.length;

  if (allItems.length === 0) {
    status.textContent = "Объявлений пока нет.";
  } else if (visibleItems.length === 0) {
    status.textContent = "Важных объявлений не найдено.";
  } else {
    status.textContent = "Объявления загружены.";
  }
}

async function loadAnnouncements() {
  status.textContent = "Загрузка объявлений...";
  status.classList.remove("error");
  reload.disabled = true;
  list.replaceChildren();

  try {
    const response = await fetch("/api/announcements");
    if (!response.ok) {
      throw new Error(`Ошибка сервера: ${response.status}`);
    }

    const data = await response.json();
    allItems = Array.isArray(data.items) ? data.items : [];

    renderAnnouncements();
  } catch (error) {
    status.textContent = `Не удалось загрузить данные: ${error.message}`;
    status.classList.add("error");
    count.textContent = "0";
    console.error(error);
  } finally {
    reload.disabled = false;
  }
}

if (importantOnly) {
  importantOnly.addEventListener("change", renderAnnouncements);
}

reload.addEventListener("click", loadAnnouncements);

loadAnnouncements();

