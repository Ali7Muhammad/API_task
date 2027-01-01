const BASE = "https://dummyjson.com";
const $ = (id) => document.getElementById(id);

async function api(path, options = {}) {
  const res = await fetch(BASE + path, options);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "فشل الطلب " + res.status);
  if (options.method && options.method !== "GET") console.log(options.method, path, data);
  return data;
}

const send = (path, method, body) =>
  api(path, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

async function getUsers() {
  const { users } = await api("/users?limit=208");
  return new Map(users.map((u) => [u.id, { id: u.id, name: `${u.firstName} ${u.lastName}`, image: u.image }]));
}

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

const authorBox = (user) =>
  el("div", { className: "author" },
    el("img", { src: user?.image || "", alt: "" }),
    el("span", { textContent: user?.name || "مستخدم غير معروف" }));

const setStatus = (text = "") => ($("status").textContent = text);
const getId = () => Number(new URLSearchParams(location.search).get("id"));
