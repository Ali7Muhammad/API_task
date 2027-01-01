let posts = [];
let users = new Map();
let activeTag = null;
let current = 0;
let timer = null;

const authorName = (p) => users.get(p.userId)?.name || "";

const detailsLink = (p) =>
  el("a", { className: "btn", href: `post.html?id=${p.id}`, textContent: "عرض التفاصيل" });

function card(p) {
  return el("article", { className: "card" },
    el("h3", { textContent: p.title, dir: "auto" }),
    el("p", { textContent: p.body.length > 100 ? p.body.slice(0, 100) + "..." : p.body, dir: "auto" }),
    el("div", {}, ...p.tags.map((t) => el("span", { className: "tag", textContent: t }))),
    el("p", { textContent: `الإعجابات: ${p.reactions.likes} | المشاهدات: ${p.views}` }),
    authorBox(users.get(p.userId)),
    detailsLink(p));
}

function renderCards() {
  const q = $("search").value.trim().toLowerCase();
  const list = posts.filter((p) =>
    (!activeTag || p.tags.includes(activeTag)) &&
    (p.title.toLowerCase().includes(q) || authorName(p).toLowerCase().includes(q)));
  $("cards").replaceChildren(...list.map(card));
  setStatus(list.length ? "" : "لا توجد نتائج مطابقة");
}

function renderTags() {
  const tags = [null, ...new Set(posts.flatMap((p) => p.tags))];
  $("tags").replaceChildren(...tags.map((tag) =>
    el("button", {
      textContent: tag || "الكل",
      className: tag === activeTag ? "active" : "",
      onclick: () => { activeTag = tag; renderTags(); renderCards(); },
    })));
}

function showSlide(i) {
  const slides = $("slides").children;
  current = (i + slides.length) % slides.length;
  [...slides].forEach((s, n) => (s.hidden = n !== current));
  [...$("dots").children].forEach((d, n) => d.classList.toggle("active", n === current));
}

const stopAuto = () => clearInterval(timer);
function startAuto() {
  stopAuto();
  timer = setInterval(() => showSlide(current + 1), 3000);
}

function initSlider() {
  const top = [...posts].sort((a, b) => b.reactions.likes - a.reactions.likes).slice(0, 5);
  $("slides").replaceChildren(...top.map(card));
  $("dots").replaceChildren(...top.map((_, i) =>
    el("button", { className: "dot", ariaLabel: `الشريحة ${i + 1}`, onclick: () => showSlide(i) })));
  $("prev").onclick = () => showSlide(current - 1);
  $("next").onclick = () => showSlide(current + 1);
  $("slider").onmouseenter = stopAuto;
  $("slider").onmouseleave = startAuto;
  $("slider").hidden = false;
  showSlide(0);
  startAuto();
}

(async function init() {
  try {
    const [data, userMap] = await Promise.all([api("/posts?limit=0"), getUsers()]);
    posts = data.posts;
    users = userMap;
    initSlider();
    renderTags();
    renderCards();
    $("search").addEventListener("input", renderCards);
  } catch (err) {
    setStatus("تعذر تحميل المنشورات: " + err.message);
  }
})();
