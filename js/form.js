const isEdit = document.body.dataset.page === "edit";
const id = getId();
let users = new Map();

function updatePreview() {
  const user = users.get(Number($("userSelect").value));
  $("pTitle").textContent = $("titleInput").value || "عنوان المنشور";
  $("pBody").textContent = $("bodyInput").value || "نص المنشور يظهر هنا";
  $("counter").textContent = $("bodyInput").value.length;
  $("pAuthor").textContent = user ? user.name : "لم يتم اختيار الكاتب";
  $("pImage").hidden = !user;
  if (user) $("pImage").src = user.image;
}

$("postForm").addEventListener("input", updatePreview);
$("postForm").addEventListener("change", updatePreview);

$("postForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const post = {
    title: $("titleInput").value.trim(),
    body: $("bodyInput").value.trim(),
    userId: Number($("userSelect").value),
  };
  if (!post.title || !post.body || !post.userId) return setStatus("املأ جميع الحقول.");
  $("submitBtn").disabled = true;
  try {
    if (isEdit) await send(`/posts/${id}`, "PUT", post);
    else await send("/posts/add", "POST", post);
    setStatus("تم الحفظ، سيتم تحويلك...");
    scrollTo(0, 0);
    setTimeout(() => (location.href = isEdit ? `post.html?id=${id}` : "posts.html"), 2000);
  } catch (err) {
    $("submitBtn").disabled = false;
    setStatus("تعذر الحفظ: " + err.message);
  }
});

(async function init() {
  updatePreview();
  if (isEdit && !id) return setStatus("لا يوجد رقم منشور في الرابط.");
  try {
    const [userMap, post] = await Promise.all([getUsers(), isEdit ? api(`/posts/${id}`) : null]);
    users = userMap;
    $("userSelect").replaceChildren(
      new Option("اختر الكاتب", ""),
      ...[...users.values()].map((u) => new Option(`${u.id} - ${u.name}`, u.id)));
    if (post) {
      $("titleInput").value = post.title;
      $("bodyInput").value = post.body;
      $("userSelect").value = post.userId;
    }
    updatePreview();
    $("submitBtn").disabled = false;
    setStatus();
  } catch (err) {
    setStatus("تعذر تحميل البيانات: " + err.message);
  }
})();
