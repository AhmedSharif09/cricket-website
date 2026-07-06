const express = require('express');
const http = require('http');
const path = require('path');
const fs = require('fs');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;
const POSTS_FILE = path.join(__dirname, 'data', 'posts.json');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ---------- Helpers to read/write posts ----------
function readPosts() {
  const raw = fs.readFileSync(POSTS_FILE, 'utf-8');
  return JSON.parse(raw);
}

function writePosts(posts) {
  fs.writeFileSync(POSTS_FILE, JSON.stringify(posts, null, 2));
}

// ---------- REST API ----------

// Get all posts
app.get('/api/posts', (req, res) => {
  const posts = readPosts();
  res.json(posts);
});

// Like a post
app.post('/api/posts/:id/like', (req, res) => {
  const posts = readPosts();
  const post = posts.find(p => p.id === parseInt(req.params.id));
  if (!post) return res.status(404).json({ error: 'Post not found' });

  post.likes += 1;
  writePosts(posts);
  res.json({ likes: post.likes });
});

// Add a comment to a post
app.post('/api/posts/:id/comment', (req, res) => {
  const posts = readPosts();
  const post = posts.find(p => p.id === parseInt(req.params.id));
  if (!post) return res.status(404).json({ error: 'Post not found' });

  const { name, text } = req.body;
  if (!name || !text) {
    return res.status(400).json({ error: 'Name and comment text are required' });
  }

  const comment = { name: name.trim(), text: text.trim() };
  post.comments.push(comment);
  writePosts(posts);
  res.json({ comments: post.comments });
});

// Share a post (just increments a share counter for this demo)
app.post('/api/posts/:id/share', (req, res) => {
  const posts = readPosts();
  const post = posts.find(p => p.id === parseInt(req.params.id));
  if (!post) return res.status(404).json({ error: 'Post not found' });

  post.shares += 1;
  writePosts(posts);
  res.json({ shares: post.shares });
});

// ---------- Live Score Simulation ----------
// This simulates a live cricket match. In a real app, you'd pull this
// from a live cricket data provider (e.g. CricAPI, Cricbuzz unofficial API, etc.)
let matchState = {
  team1: 'Pakistan',
  team2: 'India',
  battingTeam: 'Pakistan',
  runs: 45,
  wickets: 1,
  overs: 6.2,
  status: 'Live'
};

function simulateNextBall() {
  const outcomes = [0, 1, 1, 2, 4, 4, 6, 'W']; // weighted outcomes
  const outcome = outcomes[Math.floor(Math.random() * outcomes.length)];

  if (outcome === 'W') {
    matchState.wickets = Math.min(matchState.wickets + 1, 10);
  } else {
    matchState.runs += outcome;
  }

  // increment overs (each over = 6 balls)
  let [oversPart, ballsPart] = matchState.overs.toString().split('.');
  let balls = ballsPart ? parseInt(ballsPart) : 0;
  balls += 1;
  if (balls === 6) {
    oversPart = parseInt(oversPart) + 1;
    balls = 0;
  }
  matchState.overs = parseFloat(`${oversPart}.${balls}`);

  if (matchState.wickets >= 10 || matchState.overs >= 20) {
    matchState.status = 'Innings Break';
  }

  io.emit('scoreUpdate', matchState);
}

// Push a simulated live score update every 5 seconds
setInterval(() => {
  if (matchState.status === 'Live') {
    simulateNextBall();
  }
}, 5000);

io.on('connection', (socket) => {
  console.log('A user connected for live score updates');
  // send current state immediately on connect
  socket.emit('scoreUpdate', matchState);

  socket.on('disconnect', () => {
    console.log('User disconnected');
  });
});

server.listen(PORT, () => {
  console.log(`Cricket website running at http://localhost:${PORT}`);
});
