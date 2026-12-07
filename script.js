// Sample posts shown in the Reddit-style feed.
// Images are stored in the images folder inside this project.
const posts = [
  {
    id: 1,
    community: "r/webdev",
    user: "u/code_ninja",
    hoursAgo: 2,
    title: "Finally understood how the JavaScript event loop works!",
    text: "After a week of reading, it clicked: the call stack runs first, then microtasks (promises), then the callback queue. Draw it on paper, it helps a lot.",
    image: null,
    votes: 1243,
    comments: [
      { user: "u/dev_anna", text: "Great summary. Philip Roberts' talk helped me too." },
      { user: "u/jsfan", text: "Now learn async/await next." }
    ]
  },
  {
    id: 2,
    community: "r/javascript",
    user: "u/pixel_pusher",
    hoursAgo: 5,
    title: "A beautiful sunset to end the day 🌅",
    text: "Taking a little break and enjoying the view.",
    image: "images/purple-sunset.jpeg",
    votes: 856,
    comments: [
      { user: "u/css_wizard", text: "Those colors look amazing!" }
    ]
  },
  {
    id: 3,
    community: "r/learnprogramming",
    user: "u/newbie_dev",
    hoursAgo: 8,
    title: "Tips for a first technical interview?",
    text: "I have my first internship interview coming up. Revise DOM manipulation, closures, array methods (map/filter/reduce) and be ready to explain your own project. Anything else?",
    image: null,
    votes: 532,
    comments: [
      { user: "u/senior_dev", text: "Explain your thinking out loud, it matters more than the perfect answer." },
      { user: "u/hr_helper", text: "Also be honest when you don't know something." }
    ]
  },
  {
    id: 4,
    community: "r/kerala",
    user: "u/backwater_bob",
    hoursAgo: 11,
    title: "A peaceful road surrounded by beautiful trees",
    text: "Nature has its own way of making us feel relaxed.",
    image: "images/autumn-road.jpeg",
    votes: 2410,
    comments: [
      { user: "u/kozhikode_kid", text: "Such a peaceful view!" }
    ]
  },
  {
    id: 5,
    community: "r/webdev",
    user: "u/flex_grid",
    hoursAgo: 14,
    title: "Flexbox vs Grid: when do you use which?",
    text: "My rule of thumb: Flexbox for one-dimensional layouts (a row or a column), Grid for two-dimensional layouts (rows AND columns). This very page uses both.",
    image: null,
    votes: 978,
    comments: []
  },
  {
    id: 6,
    community: "r/programming",
    user: "u/dark_mode_lover",
    hoursAgo: 20,
    title: "A fresh morning view 🌄",
    text: "A little sunshine and green hills can make the day better.",
    image: "images/sunrise-hills.jpeg",
    votes: 3105,
    comments: [
      { user: "u/light_user", text: "Beautiful view!" }
    ]
  }
];

// Keep each post's vote and saved status separately.
const state = {};
posts.forEach((post) => {
  state[post.id] = { vote: 0, saved: false };
});

const feed = document.getElementById("feed");

// Convert the post age into readable text.
function timeAgo(hours) {
  return hours < 24
    ? `${hours} hr. ago`
    : `${Math.floor(hours / 24)} day ago`;
}

// Escape user-entered text before displaying it in HTML.
function escapeHTML(value) {
  const div = document.createElement("div");
  div.textContent = value;
  return div.innerHTML;
}

function commentHTML(comment) {
  return `
    <div class="comment">
      <strong>${escapeHTML(comment.user)}</strong>
      ${escapeHTML(comment.text)}
    </div>`;
}

// Create the HTML for one post.
function postHTML(post) {
  const postState = state[post.id];
  const score = post.votes + postState.vote;

  return `
    <article class="post" data-id="${post.id}">
      <div class="votes">
        <button class="vote-btn up ${postState.vote === 1 ? "active" : ""}"
          data-action="up" aria-label="Upvote">▲</button>

        <span class="vote-count ${postState.vote === 1 ? "up" : postState.vote === -1 ? "down" : ""}">
          ${score}
        </span>

        <button class="vote-btn down ${postState.vote === -1 ? "active" : ""}"
          data-action="down" aria-label="Downvote">▼</button>
      </div>

      <div class="post-body">
        <div class="post-meta">
          <strong>${escapeHTML(post.community)}</strong>
          • Posted by ${escapeHTML(post.user)}
          • ${timeAgo(post.hoursAgo)}
        </div>

        <h2 class="post-title">${escapeHTML(post.title)}</h2>

        ${post.text ? `<p class="post-text">${escapeHTML(post.text)}</p>` : ""}

        ${post.image ? `
          <img
            class="post-image"
            src="${post.image}"
            alt="Image shared in ${escapeHTML(post.community)}"
          />
        ` : ""}

        <div class="actions">
          <button class="action-btn" data-action="comment">
            💬 ${post.comments.length} Comments
          </button>
          <button class="action-btn" data-action="share">↗ Share</button>
          <button class="action-btn ${postState.saved ? "saved" : ""}" data-action="save">
            ${postState.saved ? "★ Saved" : "☆ Save"}
          </button>
        </div>

        <div class="comments">
          <div class="comment-list">
            ${post.comments.map(commentHTML).join("")}
          </div>

          <div class="comment-form">
            <input type="text" placeholder="Add a comment" aria-label="Add a comment" />
            <button data-action="add-comment">Post</button>
          </div>
        </div>
      </div>
    </article>`;
}

// Display all posts in the feed.
function renderFeed() {
  feed.innerHTML = posts.map(postHTML).join("");
}

// Handle post buttons using one event listener on the feed.
feed.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;

  const postElement = button.closest(".post");
  const id = Number(postElement.dataset.id);
  const post = posts.find((item) => item.id === id);
  const action = button.dataset.action;

  if (action === "up" || action === "down") {
    const clickedVote = action === "up" ? 1 : -1;
    state[id].vote = state[id].vote === clickedVote ? 0 : clickedVote;
    updatePost(postElement, post);
  } else if (action === "save") {
    state[id].saved = !state[id].saved;
    updatePost(postElement, post);
  } else if (action === "comment") {
    postElement.querySelector(".comments").classList.toggle("open");
  } else if (action === "share") {
    sharePost(id);
  } else if (action === "add-comment") {
    addComment(postElement, post);
  }
});

// Rebuild one post after its vote or saved state changes.
function updatePost(postElement, post) {
  const commentsWereOpen = postElement.querySelector(".comments").classList.contains("open");
  postElement.outerHTML = postHTML(post);

  if (commentsWereOpen) {
    feed.querySelector(`[data-id="${post.id}"] .comments`).classList.add("open");
  }
}

// Add a new comment to the selected post.
function addComment(postElement, post) {
  const input = postElement.querySelector(".comment-form input");
  const text = input.value.trim();

  if (!text) return;

  post.comments.push({ user: "u/you", text });
  postElement.outerHTML = postHTML(post);
  feed.querySelector(`[data-id="${post.id}"] .comments`).classList.add("open");
}

// Allow users to submit a comment by pressing Enter.
feed.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && event.target.matches(".comment-form input")) {
    event.target.nextElementSibling.click();
  }
});

// Copy a link to the selected post.
function sharePost(id) {
  const link = `${location.href.split("#")[0]}#post-${id}`;

  if (navigator.clipboard) {
    navigator.clipboard.writeText(link).then(
      () => showToast("Link copied to clipboard"),
      () => showToast("Could not copy link")
    );
  } else {
    showToast("Copy not supported in this browser");
  }
}

// Show a small message at the bottom of the page.
let toastTimer;

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2000);
}

// Light and dark mode.
const THEME_KEY = "theme";
const toggleButton = document.getElementById("theme-toggle");

function getSavedTheme() {
  try {
    return localStorage.getItem(THEME_KEY);
  } catch {
    return null;
  }
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);

  const isDark = theme === "dark";
  document.getElementById("theme-icon").textContent = isDark ? "☀️" : "🌙";
  document.getElementById("theme-label").textContent = isDark ? "Light" : "Dark";
  toggleButton.setAttribute("aria-pressed", String(isDark));
}

function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute("data-theme");
  const newTheme = currentTheme === "dark" ? "light" : "dark";

  applyTheme(newTheme);

  try {
    localStorage.setItem(THEME_KEY, newTheme);
  } catch {
    // The page can still change theme if localStorage is unavailable.
  }
}

function initTheme() {
  const savedTheme = getSavedTheme();
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

  applyTheme(savedTheme || (prefersDark ? "dark" : "light"));
}

toggleButton.addEventListener("click", toggleTheme);

// Start the page.
initTheme();
renderFeed();
