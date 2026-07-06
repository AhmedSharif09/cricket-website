# Cricket Zone - Local Demo Website

Node.js/Express backend jis mein cricket news feed hai with **Like**, **Comment**, aur **Share** functionality, plus **live score updates** (simulated) via Socket.io.

## Chalane ka tareeqa (How to run)

1. Terminal khol kar is folder mein jayein:
   ```bash
   cd cricket-website
   ```

2. Dependencies install karein:
   ```bash
   npm install
   ```

3. Server start karein:
   ```bash
   npm start
   ```

4. Browser mein kholein:
   ```
   http://localhost:3000
   ```

## Features

- **Like** — har post ko like kar sakte hain, count backend mein save hota hai (`data/posts.json`)
- **Comment** — naam aur comment likh kar submit kar sakte hain, list turant update hoti hai
- **Share** — share count badhta hai aur ek demo link clipboard mein copy hota hai
- **Live Score** — top par ek live score widget hai jo Socket.io ke zariye har 5 seconds mein update hota hai (simulated match: Pakistan vs India). Real match data ke liye is simulation ko kisi live cricket API (e.g. CricAPI) se replace kiya ja sakta hai.

## Folder Structure

```
cricket-website/
├── server.js          # Express backend + Socket.io live score logic
├── package.json
├── data/
│   └── posts.json     # Posts, likes, shares, comments (simple JSON storage)
└── public/
    ├── index.html      # Frontend page
    ├── style.css        # Styling
    └── script.js        # Frontend logic (API calls + Socket.io client)
```

## Aage kya kar sakte hain (Next steps for a real deployment)

- `data/posts.json` ke bajaye MongoDB/MySQL/PostgreSQL use karein taake concurrent users handle ho sakein
- Live score ke liye real cricket API (CricAPI, SportMonks, etc.) integrate karein
- User authentication add karein (taake comments real users se aayein, fake naam na likha ja sake)
- Production mein deploy karne ke liye Render, Railway, ya VPS use karein
