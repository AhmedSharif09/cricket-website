// ---------- LIVE SCORE (via Socket.io) ----------
const socket = io();

socket.on('scoreUpdate', (state) => {
  document.getElementById('team1').textContent = state.team1;
  document.getElementById('team2').textContent = state.team2;
  document.getElementById('battingTeam').textContent = state.battingTeam;
  document.getElementById('runs').textContent = state.runs;
  document.getElementById('wickets').textContent = state.wickets;
  document.getElementById('overs').textContent = state.overs.toFixed(1);
  document.getElementById('status').textContent =
    state.status === 'Live' ? 'Updating every few seconds...' : state.status;
});

// ---------- NEWS FEED (Like / Comment / Share) ----------
const feedEl = document.getElementById('feed');

async function loadPosts() {
  const res = await fetch('/api/posts');
  const posts = await res.json();
  renderPosts(posts);
}

function renderPosts(posts) {
  feedEl.innerHTML = '';

  posts.forEach((post) => {
    const postEl = document.createElement('div');
    postEl.className = 'post';
    postEl.innerHTML = `
      <img src="${post.image}" alt="${post.title}" />
      <div class="post-body">
        <h2 class="post-title">${post.title}</h2>
        <p class="post-content">${post.content}</p>
        <div class="post-actions">
          <button class="action-btn like-btn" data-id="${post.id}">👍 Like (<span class="like-count">${post.likes}</span>)</button>
          <button class="action-btn comment-toggle-btn" data-id="${post.id}">💬 Comment (${post.comments.length})</button>
          <button class="action-btn share-btn" data-id="${post.id}">🔗 Share (<span class="share-count">${post.shares}</span>)</button>
        </div>
        <div class="comments-section" id="comments-${post.id}">
          <div class="comment-list">
            ${post.comments.map(c => `<div class="comment"><strong>${escapeHtml(c.name)}:</strong> ${escapeHtml(c.text)}</div>`).join('')}
          </div>
          <div class="comment-form">
            <input type="text" placeholder="Your name" class="comment-name" id="name-${post.id}" />
            <input type="text" placeholder="Write a comment..." class="comment-text" id="text-${post.id}" />
            <button class="submit-comment-btn" data-id="${post.id}">Post</button>
          </div>
        </div>
      </div>
    `;
    feedEl.appendChild(postEl);
  });

  attachEventListeners();
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function attachEventListeners() {
  // Like button
  document.querySelectorAll('.like-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.id;
      const res = await fetch(`/api/posts/${id}/like`, { method: 'POST' });
      const data = await res.json();
      btn.querySelector('.like-count').textContent = data.likes;
      btn.classList.add('liked');
    });
  });

  // Share button
  document.querySelectorAll('.share-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.id;
      const res = await fetch(`/api/posts/${id}/share`, { method: 'POST' });
      const data = await res.json();
      btn.querySelector('.share-count').textContent = data.shares;

      // Copy a demo "share link" to clipboard
      const shareUrl = `${window.location.origin}?post=${id}`;
      navigator.clipboard.writeText(shareUrl).catch(() => {});
      alert('Link copied! (Share count updated)');
    });
  });

  // Toggle comment section
  document.querySelectorAll('.comment-toggle-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const section = document.getElementById(`comments-${id}`);
      section.classList.toggle('open');
    });
  });

  // Submit new comment
  document.querySelectorAll('.submit-comment-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.id;
      const nameInput = document.getElementById(`name-${id}`);
      const textInput = document.getElementById(`text-${id}`);
      const name = nameInput.value.trim();
      const text = textInput.value.trim();

      if (!name || !text) {
        alert('Please enter your name and comment.');
        return;
      }

      const res = await fetch(`/api/posts/${id}/comment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, text })
      });
      const data = await res.json();

      // Re-render just the comment list for this post
      const list = document.querySelector(`#comments-${id} .comment-list`);
      list.innerHTML = data.comments
        .map(c => `<div class="comment"><strong>${escapeHtml(c.name)}:</strong> ${escapeHtml(c.text)}</div>`)
        .join('');

      nameInput.value = '';
      textInput.value = '';

      // Update comment count on the toggle button
      const toggleBtn = document.querySelector(`.comment-toggle-btn[data-id="${id}"]`);
      toggleBtn.textContent = `💬 Comment (${data.comments.length})`;
    });
  });
}

loadPosts();
