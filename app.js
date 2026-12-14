"use strict";

const STORAGE_KEY = "creator-content-forge.posts.v1";
const PREFERENCES_KEY = "creator-content-forge.preferences.v1";
const AI_SETTINGS_KEY = "creator-content-forge.ai.v1";

const platformCopy = {
  linkedin: {
    eyebrow: "LinkedIn folder",
    title: "LinkedIn posts",
    subtitle: "Professional ideas, drafts, and ready-to-publish posts.",
    empty: "Start with a professional insight, a lesson learned, or a useful question for your network."
  },
  instagram: {
    eyebrow: "Instagram folder",
    title: "Instagram posts",
    subtitle: "Captions, carousels, videos, and personal moments worth sharing.",
    empty: "Start with the moment, the story, or the first line of your caption."
  }
};

const typeLabels = {
  text: "Text",
  video: "Video",
  carousel: "Carousel",
  "personal-photo": "Personal photo"
};

const elements = {
  folderList: document.querySelector("#folderList"),
  linkedinCount: document.querySelector("#linkedinCount"),
  instagramCount: document.querySelector("#instagramCount"),
  platformEyebrow: document.querySelector("#platformEyebrow"),
  pageTitle: document.querySelector("#pageTitle"),
  pageSubtitle: document.querySelector("#pageSubtitle"),
  draftCount: document.querySelector("#draftCount"),
  readyCount: document.querySelector("#readyCount"),
  searchInput: document.querySelector("#searchInput"),
  statusFilter: document.querySelector("#statusFilter"),
  postGrid: document.querySelector("#postGrid"),
  emptyState: document.querySelector("#emptyState"),
  emptyTitle: document.querySelector("#emptyTitle"),
  emptyText: document.querySelector("#emptyText"),
  newPostButton: document.querySelector("#newPostButton"),
  emptyNewPostButton: document.querySelector("#emptyNewPostButton"),
  editorBackdrop: document.querySelector("#editorBackdrop"),
  editorEyebrow: document.querySelector("#editorEyebrow"),
  editorTitle: document.querySelector("#editorTitle"),
  closeEditorButton: document.querySelector("#closeEditorButton"),
  cancelEditorButton: document.querySelector("#cancelEditorButton"),
  deletePostButton: document.querySelector("#deletePostButton"),
  postForm: document.querySelector("#postForm"),
  platformInput: document.querySelector("#platformInput"),
  typeInput: document.querySelector("#typeInput"),
  contentFirstInput: document.querySelector("#contentFirstInput"),
  fieldsContainer: document.querySelector("#fieldsContainer"),
  titleField: document.querySelector("#titleField"),
  contentField: document.querySelector("#contentField"),
  titleInput: document.querySelector("#titleInput"),
  contentInput: document.querySelector("#contentInput"),
  statusPreview: document.querySelector("#statusPreview"),
  wordCount: document.querySelector("#wordCount"),
  readyBanner: document.querySelector("#readyBanner"),
  previewBackdrop: document.querySelector("#previewBackdrop"),
  previewEyebrow: document.querySelector("#previewEyebrow"),
  previewTitle: document.querySelector("#previewTitle"),
  previewBody: document.querySelector("#previewBody"),
  closePreviewButton: document.querySelector("#closePreviewButton"),
  previewCopyButton: document.querySelector("#previewCopyButton"),
  previewDownloadButton: document.querySelector("#previewDownloadButton"),
  aiBaseUrlInput: document.querySelector("#aiBaseUrlInput"),
  aiModelInput: document.querySelector("#aiModelInput"),
  aiKeyInput: document.querySelector("#aiKeyInput"),
  generateTitleButton: document.querySelector("#generateTitleButton"),
  generateContentButton: document.querySelector("#generateContentButton"),
  generateImageButton: document.querySelector("#generateImageButton"),
  aiImageFigure: document.querySelector("#aiImageFigure"),
  aiImage: document.querySelector("#aiImage"),
  aiImageDownload: document.querySelector("#aiImageDownload"),
  generateGifButton: document.querySelector("#generateGifButton"),
  generateVideoButton: document.querySelector("#generateVideoButton"),
  aiMediaFigure: document.querySelector("#aiMediaFigure"),
  aiGif: document.querySelector("#aiGif"),
  aiVideo: document.querySelector("#aiVideo"),
  aiMediaDownload: document.querySelector("#aiMediaDownload"),
  aiStatus: document.querySelector("#aiStatus"),
  toast: document.querySelector("#toast")
};

let posts = loadPosts();
let preferences = loadPreferences();
let activePlatform = "linkedin";
let editingPostId = null;
let toastTimer = null;
let previewPostId = null;

function loadPosts() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(parsed) ? parsed.filter(isValidPost) : [];
  } catch {
    return [];
  }
}

function loadPreferences() {
  try {
    const parsed = JSON.parse(localStorage.getItem(PREFERENCES_KEY) || "{}");
    return { contentFirst: Boolean(parsed.contentFirst) };
  } catch {
    return { contentFirst: false };
  }
}

function isValidPost(post) {
  return Boolean(
    post &&
    typeof post.id === "string" &&
    ["linkedin", "instagram"].includes(post.platform) &&
    typeof post.title === "string" &&
    typeof post.content === "string" &&
    Object.hasOwn(typeLabels, post.type)
  );
}

function savePosts() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
}

function loadAiSettings() {
  try {
    const parsed = JSON.parse(localStorage.getItem(AI_SETTINGS_KEY) || "{}");
    return {
      baseUrl: typeof parsed.baseUrl === "string" ? parsed.baseUrl : "https://api.openai.com/v1",
      model: typeof parsed.model === "string" ? parsed.model : "gpt-4o-mini",
      apiKey: typeof parsed.apiKey === "string" ? parsed.apiKey : ""
    };
  } catch {
    return { baseUrl: "https://api.openai.com/v1", model: "gpt-4o-mini", apiKey: "" };
  }
}

function saveAiSettings() {
  localStorage.setItem(AI_SETTINGS_KEY, JSON.stringify({
    baseUrl: elements.aiBaseUrlInput.value.trim(),
    model: elements.aiModelInput.value.trim(),
    apiKey: elements.aiKeyInput.value.trim()
  }));
}

async function generateWithAi(kind) {
  saveAiSettings();
  const { baseUrl, model, apiKey } = loadAiSettings();
  if (!apiKey) {
    elements.aiStatus.textContent = "Add your API key first. It stays in this browser.";
    elements.aiKeyInput.focus();
    return;
  }
  const platform = elements.platformInput.value === "instagram" ? "Instagram" : "LinkedIn";
  const title = elements.titleInput.value.trim();
  const content = elements.contentInput.value.trim();
  const prompt = kind === "title"
    ? `Suggest one clear ${platform} post title for this content. Reply with the title only.\n\n${content || title}`
    : `Write a professional ${platform} post${title ? ` titled "${title}"` : ""}. Keep it concise, concrete, and ready to publish. Reply with the post text only.`;
  elements.aiStatus.textContent = "Generating…";
  try {
    const response = await fetch(`${baseUrl.replace(/\/$/, "")}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({ model, messages: [{ role: "user", content: prompt }] })
    });
    if (!response.ok) throw new Error(`Provider returned ${response.status}`);
    const data = await response.json();
    const text = data.choices?.[0]?.message?.content?.trim();
    if (!text) throw new Error("Provider returned no text");
    if (kind === "title") elements.titleInput.value = text.replace(/^["']|["']$/g, "");
    else elements.contentInput.value = text;
    updateEditorStatus();
    elements.aiStatus.textContent = "Done. Review it before saving.";
  } catch (error) {
    elements.aiStatus.textContent = `Generation failed: ${error.message}. Check the key, model, and that the provider allows browser requests.`;
  }
}

async function generateImageWithAi() {
  saveAiSettings();
  const { baseUrl, apiKey } = loadAiSettings();
  if (!apiKey) {
    elements.aiStatus.textContent = "Add your API key first. It stays in this browser.";
    elements.aiKeyInput.focus();
    return;
  }
  const subject = elements.titleInput.value.trim() || elements.contentInput.value.trim();
  if (!subject) {
    elements.aiStatus.textContent = "Write a title or content first, so the image has a subject.";
    return;
  }
  elements.aiStatus.textContent = "Generating image…";
  try {
    const response = await fetch(`${baseUrl.replace(/\/$/, "")}/images/generations`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: "gpt-image-1",
        prompt: `Organic, natural-looking social media image for a professional post about: ${subject}. Real workspace, natural light, no text, no logos.`,
        size: "1024x1024"
      })
    });
    if (!response.ok) throw new Error(`Provider returned ${response.status}`);
    const data = await response.json();
    const item = data.data?.[0];
    const src = item?.b64_json ? `data:image/png;base64,${item.b64_json}` : item?.url;
    if (!src) throw new Error("Provider returned no image");
    elements.aiImage.src = src;
    elements.aiImageDownload.href = src;
    elements.aiImageFigure.hidden = false;
    elements.aiStatus.textContent = "Image ready. Download it and attach it to your post.";
  } catch (error) {
    elements.aiStatus.textContent = `Image generation failed: ${error.message}. Image generation needs an OpenAI key and a provider that allows browser requests.`;
  }
}

function drawMediaFrame(ctx, width, height, title, body, phase) {
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, "#0b1e3a"); gradient.addColorStop(1, "#0a66c2");
  ctx.fillStyle = gradient; ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = "rgba(255,255,255,.12)";
  ctx.beginPath(); ctx.arc(width * .85, height * .12, width * .28, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffffff"; ctx.font = `800 ${Math.round(width * .055)}px Inter, Arial, sans-serif`;
  const words = (title || "Creator Content Forge").split(" ");
  let line = "", y = height * .3;
  for (const word of words) {
    if ((line + " " + word).trim().length > 24) { ctx.fillText(line.trim(), width * .08, y); y += height * .09; line = word; }
    else line += " " + word;
  }
  if (line.trim()) ctx.fillText(line.trim(), width * .08, y);
  ctx.font = `${Math.round(width * .032)}px Inter, Arial, sans-serif`;
  ctx.fillStyle = "#dbeafe";
  ctx.fillText((body || "").slice(0, 72), width * .08, y + height * .12);
  // Animated flow dots, content stays fixed
  ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.setLineDash([8, 10]); ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(width * .08, height * .82); ctx.lineTo(width * .92, height * .82); ctx.stroke();
  ctx.setLineDash([]);
  for (let i = 0; i < 5; i++) {
    const x = width * (.08 + ((phase + i / 5) % 1) * .84);
    ctx.fillStyle = "#22c55e"; ctx.beginPath(); ctx.arc(x, height * .82, width * .014, 0, Math.PI * 2); ctx.fill();
  }
}

async function planMediaWithAi(kind) {
  saveAiSettings();
  const { baseUrl, model, apiKey } = loadAiSettings();
  if (!apiKey) {
    elements.aiStatus.textContent = "Add your API key first. It stays in this browser.";
    elements.aiKeyInput.focus();
    return null;
  }
  const title = elements.titleInput.value.trim();
  const body = elements.contentInput.value.trim();
  if (!title && !body) { elements.aiStatus.textContent = "Write a title or content first."; return null; }
  elements.aiStatus.textContent = `Planning ${kind} with your model…`;
  const response = await fetch(`${baseUrl.replace(/\/$/, "")}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model,
      messages: [{ role: "user", content: `Plan a short animated ${kind} for this social post. Reply with exactly two lines: a short headline, then a one-line subtitle.\n\nTitle: ${title}\nContent: ${body}` }]
    })
  });
  if (!response.ok) throw new Error(`Provider returned ${response.status}`);
  const data = await response.json();
  const lines = (data.choices?.[0]?.message?.content || "").trim().split("\n").map((line) => line.trim()).filter(Boolean);
  return { title: lines[0] || title, body: lines[1] || body };
}

async function generateGif() {
  let plan;
  try { plan = await planMediaWithAi("GIF"); } catch (error) {
    elements.aiStatus.textContent = `GIF planning failed: ${error.message}`; return;
  }
  if (!plan) return;
  const { title, body } = plan;
  elements.aiStatus.textContent = "Generating GIF…";
  try {
    const { GIFEncoder, quantize, applyPalette } = await import("https://cdn.jsdelivr.net/npm/gifenc@1.0.3/dist/gifenc.esm.js");
    const width = 720, height = 900, frames = 24;
    const canvas = document.createElement("canvas"); canvas.width = width; canvas.height = height;
    const ctx = canvas.getContext("2d");
    const gif = GIFEncoder();
    for (let i = 0; i < frames; i++) {
      drawMediaFrame(ctx, width, height, title, body, i / frames);
      const data = ctx.getImageData(0, 0, width, height).data;
      const palette = quantize(data, 256);
      gif.writeFrame(applyPalette(data, palette), width, height, { palette, delay: 80 });
    }
    gif.finish();
    const blob = new Blob([gif.bytes()], { type: "image/gif" });
    const url = URL.createObjectURL(blob);
    elements.aiGif.src = url; elements.aiGif.hidden = false; elements.aiVideo.hidden = true;
    elements.aiMediaDownload.href = url; elements.aiMediaDownload.download = "post.gif";
    elements.aiMediaFigure.hidden = false;
    elements.aiStatus.textContent = "GIF ready. Download it and attach it to your post.";
  } catch (error) {
    elements.aiStatus.textContent = `GIF generation failed: ${error.message}`;
  }
}

async function generateVideo() {
  let plan;
  try { plan = await planMediaWithAi("video"); } catch (error) {
    elements.aiStatus.textContent = `Video planning failed: ${error.message}`; return;
  }
  if (!plan) return;
  const { title, body } = plan;
  if (!window.MediaRecorder) { elements.aiStatus.textContent = "This browser cannot record video."; return; }
  elements.aiStatus.textContent = "Generating video…";
  const width = 720, height = 900;
  const canvas = document.createElement("canvas"); canvas.width = width; canvas.height = height;
  const ctx = canvas.getContext("2d");
  const stream = canvas.captureStream(30);
  const mime = MediaRecorder.isTypeSupported("video/mp4") ? "video/mp4" : "video/webm";
  const recorder = new MediaRecorder(stream, { mimeType: mime });
  const chunks = [];
  recorder.ondataavailable = (event) => chunks.push(event.data);
  const done = new Promise((resolve) => { recorder.onstop = resolve; });
  recorder.start();
  const start = performance.now();
  await new Promise((resolve) => {
    const tick = (now) => {
      const phase = (now - start) / 4000;
      drawMediaFrame(ctx, width, height, title, body, phase % 1);
      if (phase < 1) requestAnimationFrame(tick); else resolve();
    };
    requestAnimationFrame(tick);
  });
  recorder.stop(); await done;
  const ext = mime.includes("mp4") ? "mp4" : "webm";
  const blob = new Blob(chunks, { type: mime });
  const url = URL.createObjectURL(blob);
  elements.aiVideo.src = url; elements.aiVideo.hidden = false; elements.aiGif.hidden = true;
  elements.aiMediaDownload.href = url; elements.aiMediaDownload.download = `post.${ext}`;
  elements.aiMediaFigure.hidden = false;
  elements.aiStatus.textContent = `Video ready (${ext.toUpperCase()}). Download it and attach it to your post.`;
}

function savePreferences() {
  localStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences));
}

function getStatus(post) {
  return post.title.trim() && post.content.trim() ? "ready" : "draft";
}

function createId() {
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }
  return `post-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recently updated";
  return `Updated ${new Intl.DateTimeFormat(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric"
  }).format(date)}`;
}

function escapeHtml(value) {
  return value.replace(/[&<>'"]/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "'": "&#39;",
    '"': "&quot;"
  })[character]);
}

function getVisiblePosts() {
  const query = elements.searchInput.value.trim().toLowerCase();
  const status = elements.statusFilter.value;

  return posts
    .filter((post) => post.platform === activePlatform)
    .filter((post) => status === "all" || getStatus(post) === status)
    .filter((post) => {
      if (!query) return true;
      return `${post.title} ${post.content}`.toLowerCase().includes(query);
    })
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
}

function render() {
  const copy = platformCopy[activePlatform];
  const platformPosts = posts.filter((post) => post.platform === activePlatform);
  const visiblePosts = getVisiblePosts();
  const hasFilters = Boolean(elements.searchInput.value.trim()) || elements.statusFilter.value !== "all";

  elements.linkedinCount.textContent = posts.filter((post) => post.platform === "linkedin").length;
  elements.instagramCount.textContent = posts.filter((post) => post.platform === "instagram").length;
  elements.platformEyebrow.textContent = copy.eyebrow;
  elements.pageTitle.textContent = copy.title;
  elements.pageSubtitle.textContent = copy.subtitle;
  elements.draftCount.textContent = platformPosts.filter((post) => getStatus(post) === "draft").length;
  elements.readyCount.textContent = platformPosts.filter((post) => getStatus(post) === "ready").length;

  document.querySelectorAll(".folder").forEach((folder) => {
    const isActive = folder.dataset.platform === activePlatform;
    folder.classList.toggle("is-active", isActive);
    folder.setAttribute("aria-current", isActive ? "page" : "false");
  });

  const readyTotal = platformPosts.filter((post) => getStatus(post) === "ready").length;
  elements.readyBanner.hidden = readyTotal === 0;
  elements.readyBanner.textContent = readyTotal === 1
    ? "✓ 1 post ready to publish — tap to show it"
    : `✓ ${readyTotal} posts ready to publish — tap to show them`;

  elements.postGrid.innerHTML = visiblePosts.map((post) => {
    const status = getStatus(post);
    const title = post.title.trim() || "Untitled draft";
    const content = post.content.trim() || "No content yet. Open this draft and keep writing.";

    return `
      <article class="post-card${status === "ready" ? " is-ready" : ""}" data-platform="${post.platform}">
        <div class="card-meta">
          <span class="type-chip">${escapeHtml(typeLabels[post.type])}</span>
          <span class="status status-${status}">${status === "ready" ? "✓ Ready to publish" : "Draft"}</span>
        </div>
        <h2>${escapeHtml(title)}</h2>
        <p>${escapeHtml(content)}</p>
        <div class="publish-row">
          <button class="button button-primary" type="button" data-action="copy" data-id="${escapeHtml(post.id)}">Copy text</button>
          <button class="button button-ghost" type="button" data-action="preview" data-id="${escapeHtml(post.id)}">Preview</button>
          <button class="button button-ghost" type="button" data-action="download" data-id="${escapeHtml(post.id)}">Download .txt</button>
        </div>
        <div class="card-footer">
          <span class="updated">${escapeHtml(formatDate(post.updatedAt))}</span>
          <div class="card-actions">
            <button type="button" data-action="edit" data-id="${escapeHtml(post.id)}">Edit</button>
            <button class="danger-link" type="button" data-action="delete" data-id="${escapeHtml(post.id)}">Delete</button>
          </div>
        </div>
      </article>
    `;
  }).join("");

  elements.emptyState.hidden = visiblePosts.length > 0;
  elements.postGrid.hidden = visiblePosts.length === 0;
  elements.emptyTitle.textContent = hasFilters ? "No matching posts" : "No posts here yet";
  elements.emptyText.textContent = hasFilters
    ? "Try a different search or status filter."
    : copy.empty;
  elements.emptyNewPostButton.hidden = hasFilters;
}

function setFieldOrder() {
  const contentFirst = elements.contentFirstInput.checked;
  if (contentFirst) {
    elements.fieldsContainer.append(elements.contentField, elements.titleField);
  } else {
    elements.fieldsContainer.append(elements.titleField, elements.contentField);
  }
}

function updateEditorStatus() {
  const title = elements.titleInput.value.trim();
  const content = elements.contentInput.value.trim();
  const status = title && content ? "ready" : "draft";
  const words = content ? content.split(/\s+/).length : 0;

  elements.statusPreview.textContent = status === "ready" ? "Ready" : "Draft";
  elements.statusPreview.className = `status status-${status}`;
  elements.wordCount.textContent = `${words} ${words === 1 ? "word" : "words"} · ${elements.contentInput.value.length} characters`;
}

function openEditor(post = null) {
  editingPostId = post ? post.id : null;
  elements.platformInput.value = post ? post.platform : activePlatform;
  elements.typeInput.value = post ? post.type : "text";
  elements.titleInput.value = post ? post.title : "";
  elements.contentInput.value = post ? post.content : "";
  elements.contentFirstInput.checked = preferences.contentFirst;
  elements.deletePostButton.hidden = !post;
  elements.editorTitle.textContent = post ? "Edit post" : "Create post";
  updateEditorHeading();
  setFieldOrder();
  updateEditorStatus();
  elements.editorBackdrop.hidden = false;
  document.body.style.overflow = "hidden";

  window.requestAnimationFrame(() => {
    (elements.contentFirstInput.checked ? elements.contentInput : elements.titleInput).focus();
  });
}

function updateEditorHeading() {
  const platform = elements.platformInput.value === "instagram" ? "Instagram" : "LinkedIn";
  elements.editorEyebrow.textContent = editingPostId ? `${platform} post` : `New ${platform} post`;
}

function closeEditor() {
  elements.editorBackdrop.hidden = true;
  document.body.style.overflow = "";
  editingPostId = null;
}

function showToast(message) {
  window.clearTimeout(toastTimer);
  elements.toast.textContent = message;
  elements.toast.hidden = false;
  toastTimer = window.setTimeout(() => {
    elements.toast.hidden = true;
  }, 2600);
}

function publishText(post) {
  const title = post.title.trim();
  const content = post.content.trim();
  if (!title) return content;
  if (!content || content.toLowerCase().startsWith(title.toLowerCase())) return content || title;
  return `${title}\n\n${content}`;
}

function downloadPost(post) {
  const text = publishText(post);
  if (!text) { showToast("This draft has no text to download yet."); return; }
  const slug = (post.title.trim() || "post").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "post";
  const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url; link.download = `${slug}.txt`;
  document.body.append(link); link.click(); link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast("Post text downloaded.");
}

function openPreview(post) {
  previewPostId = post.id;
  elements.previewEyebrow.textContent = getStatus(post) === "ready" ? "✓ Ready to publish" : "Draft preview";
  elements.previewTitle.textContent = post.title.trim() || "Untitled draft";
  elements.previewBody.textContent = post.content.trim() || "No content yet.";
  elements.previewBackdrop.hidden = false;
  document.body.style.overflow = "hidden";
}

function closePreview() {
  elements.previewBackdrop.hidden = true;
  document.body.style.overflow = "";
  previewPostId = null;
}

async function copyPost(post) {
  const text = publishText(post);
  if (!text) {
    showToast("This draft has no text to copy yet.");
    return;
  }

  try {
    await navigator.clipboard.writeText(text);
    showToast("Copied — the full post text is ready to paste.");
  } catch {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.append(textarea);
    textarea.select();
    const copied = document.execCommand("copy");
    textarea.remove();
    showToast(copied ? "Post text copied." : "Copy failed. Open the post and copy it manually.");
  }
}

function deletePost(post) {
  const label = post.title.trim() || "this untitled draft";
  if (!window.confirm(`Delete “${label}”? This cannot be undone.`)) return false;

  posts = posts.filter((item) => item.id !== post.id);
  savePosts();
  render();
  showToast("Post deleted.");
  return true;
}

elements.folderList.addEventListener("click", (event) => {
  const folder = event.target.closest("[data-platform]");
  if (!folder) return;
  activePlatform = folder.dataset.platform;
  render();
});

elements.searchInput.addEventListener("input", render);
elements.statusFilter.addEventListener("change", render);
elements.newPostButton.addEventListener("click", () => openEditor());
elements.emptyNewPostButton.addEventListener("click", () => openEditor());
elements.closeEditorButton.addEventListener("click", closeEditor);
elements.cancelEditorButton.addEventListener("click", closeEditor);
elements.platformInput.addEventListener("change", updateEditorHeading);
elements.titleInput.addEventListener("input", updateEditorStatus);
elements.contentInput.addEventListener("input", updateEditorStatus);

elements.contentFirstInput.addEventListener("change", () => {
  preferences.contentFirst = elements.contentFirstInput.checked;
  savePreferences();
  setFieldOrder();
  (preferences.contentFirst ? elements.contentInput : elements.titleInput).focus();
});

elements.editorBackdrop.addEventListener("click", (event) => {
  if (event.target === elements.editorBackdrop) closeEditor();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !elements.editorBackdrop.hidden) closeEditor();
  if (event.key === "Escape" && !elements.previewBackdrop.hidden) closePreview();
});

elements.postGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const post = posts.find((item) => item.id === button.dataset.id);
  if (!post) return;

  if (button.dataset.action === "edit") openEditor(post);
  if (button.dataset.action === "copy") copyPost(post);
  if (button.dataset.action === "preview") openPreview(post);
  if (button.dataset.action === "download") downloadPost(post);
  if (button.dataset.action === "delete") deletePost(post);
});

elements.readyBanner.addEventListener("click", () => {
  elements.statusFilter.value = "ready";
  render();
});
elements.closePreviewButton.addEventListener("click", closePreview);
elements.previewBackdrop.addEventListener("click", (event) => {
  if (event.target === elements.previewBackdrop) closePreview();
});
elements.previewCopyButton.addEventListener("click", () => {
  const post = posts.find((item) => item.id === previewPostId);
  if (post) copyPost(post);
});
elements.previewDownloadButton.addEventListener("click", () => {
  const post = posts.find((item) => item.id === previewPostId);
  if (post) downloadPost(post);
});

const aiSettings = loadAiSettings();
elements.aiBaseUrlInput.value = aiSettings.baseUrl;
elements.aiModelInput.value = aiSettings.model;
elements.aiKeyInput.value = aiSettings.apiKey;
[elements.aiBaseUrlInput, elements.aiModelInput, elements.aiKeyInput].forEach((input) =>
  input.addEventListener("change", saveAiSettings));
elements.generateTitleButton.addEventListener("click", () => generateWithAi("title"));
elements.generateContentButton.addEventListener("click", () => generateWithAi("content"));
elements.generateImageButton.addEventListener("click", generateImageWithAi);
elements.generateGifButton.addEventListener("click", generateGif);
elements.generateVideoButton.addEventListener("click", generateVideo);

elements.deletePostButton.addEventListener("click", () => {
  const post = posts.find((item) => item.id === editingPostId);
  if (post && deletePost(post)) closeEditor();
});

elements.postForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const now = new Date().toISOString();
  const values = {
    platform: elements.platformInput.value,
    type: elements.typeInput.value,
    title: elements.titleInput.value.trim(),
    content: elements.contentInput.value.trim(),
    updatedAt: now
  };

  if (editingPostId) {
    posts = posts.map((post) => post.id === editingPostId ? { ...post, ...values } : post);
    showToast("Post saved.");
  } else {
    posts.unshift({ id: createId(), createdAt: now, ...values });
    showToast("Post created.");
  }

  activePlatform = values.platform;
  savePosts();
  closeEditor();
  render();
});

render();
