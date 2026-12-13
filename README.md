# Taskly — Simple Task Manager

A lightweight, responsive task manager built with plain HTML, CSS and JavaScript. It is designed for static hosting on GitHub Pages or Vercel.

## Features
- Add, edit and delete tasks
- Mark tasks as complete
- Set due dates and low / medium / high priority
- Filter by all, to do and completed
- Search task titles and notes
- Automatically saves tasks in the browser using `localStorage`
- Responsive layout for desktop and mobile

## Project structure

All files are in the repository root. There are no subdirectories.

- `index.html` — page structure
- `styles.css` — styling and responsive layout
- `app.js` — task management and local storage
- `README.md` — setup and deployment notes

## Run locally
Open `index.html` in a browser. No build step, package installation or server is required.

## Deploy with GitHub and Vercel
1. Unzip this project.
2. Create a new GitHub repository.
3. Upload the four files directly into the repository root (not inside a folder).
4. In Vercel, choose **Add New → Project** and import the GitHub repository.
5. Set **Framework Preset** to `Other`.
6. Leave **Build Command** and **Output Directory** empty/default. No build command is needed.
7. Deploy. Vercel will serve `index.html` from the project root.

## Important data note
Tasks are stored in the browser's local storage on the device and browser where they are created. They are not synced between devices or users. Clearing browser data may remove saved tasks. This starter app does not include login, a database or cloud backup.
