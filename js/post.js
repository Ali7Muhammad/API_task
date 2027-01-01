const id = getId();

function addComment(name, text) {
  $("comments").append(el("li", { dir: "auto" }, el("strong", { textContent: name + ": " }), text));
  $("count").textContent = $("comments").children.length;
}

function setupLike(baseLikes) {
  let liked = false;
  $("likes").textContent = baseLikes;
  $("like").onclick = () => {
    liked = !liked;
    $("likes").textContent = baseLikes + (liked ? 1 : 0);
    $("like").classList.toggle("liked", liked);
    $("like").setAttribute("aria-pressed", liked);
  };
}

function setupDelete() {
  const modal = $("modal");
  $("deleteBtn").onclick = () => (modal.hidden = false);
  $("cancelDelete").onclick = () => (modal.hidden = true);
  modal.onclick = (e) => { if (e.target === modal) modal.hidden = true; };
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") modal.hidden = true; });

  $("confirmDelete").onclick = async () => {
    $("confirmDelete").disabled = true;
    try {
      await api(`/posts/${id}`, { method: "DELETE" });
      modal.hidden = true;
      setStatus("تم الحذف، سيتم تحويلك...");
      scrollTo(0, 0);
      setTimeout(() => (location.href = "posts.html"), 2000);
    } catch (err) {
      modal.hidden = true;
      $("confirmDelete").disabled = false;
      setStatus("تعذر الحذف: " + err.message);
    }
  };
}

function setupCommentForm() {
  $("commentForm").onsubmit = async (e) => {
    e.preventDefault();
    const text = $("commentText").value.trim();
    if (!text) return;
    const button = e.submitter;
    button.disabled = true;
    try {
      const c = await send("/comments/add", "POST", { body: text, postId: id, userId: 1 });
      addComment(c.user.fullName || c.user.username, c.body);
      e.target.reset();
      setStatus();
    } catch (err) {
      setStatus("تعذرت إضافة التعليق: " + err.message);
    }
    button.disabled = false;
  };
}

(async function init() {
  if (!id) return setStatus("لا يوجد رقم منشور في الرابط، ارجع إلى صفحة المنشورات.");
  try {
    const [post, users, data] = await Promise.all([
      api(`/posts/${id}`), getUsers(), api(`/posts/${id}/comments`),
    ]);
    $("title").textContent = post.title;
    $("body").textContent = post.body;
    $("author").replaceChildren(authorBox(users.get(post.userId)));
    $("postTags").replaceChildren(...post.tags.map((t) => el("span", { className: "tag", textContent: t })));
    $("editLink").href = `edit-post.html?id=${id}`;
    data.comments.forEach((c) => addComment(c.user.fullName || c.user.username, c.body));
    setupLike(post.reactions.likes);
    setupDelete();
    setupCommentForm();
    $("post").hidden = false;
    setStatus();
  } catch (err) {
    setStatus("تعذر تحميل المنشور: " + err.message);
  }
})();
