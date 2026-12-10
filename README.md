<img width="1920" height="1080" alt="Screenshot 2026-12-11 004121" src="https://github.com/user-attachments/assets/69ab43b0-1a30-43e9-854d-acf825124e58" />
<img width="1920" height="1080" alt="Screenshot 2026-12-11 004111" src="https://github.com/user-attachments/assets/1e02146a-3003-4c78-b35c-25df0ab0158c" />
<img width="1920" height="1080" alt="Screenshot 2026-12-11 004052" src="https://github.com/user-attachments/assets/db342a9c-a8c3-4fbb-b415-3d7d2e5c89cd" />

# Street Cricket League – Points Table

A responsive street cricket tournament dashboard built using HTML, CSS, JavaScript and JSON.

## Features

- Five cricket teams and eight sample matches.
- Automatically calculates played, won, lost, tied and points.
- Calculates run difference.
- Sorts teams by points, run difference and team name.
- Ignores incomplete matches.
- Displays No Data for teams without completed matches.
- Two-step visitor welcome popup.
- Saves nickname and favourite team using LocalStorage.
- Highlights the visitor's favourite team.
- Responsive mobile and desktop design.
- Loads match data from an external JSON file.

## Technologies Used

- HTML5
- CSS3
- Vanilla JavaScript
- JSON
- LocalStorage
- GitHub Pages

## How to Run Locally

1. Clone the repository.

   git clone YOUR_GITHUB_REPOSITORY_URL

2. Open the folder in VS Code.

3. Start a local server.

   Using Python:

   python -m http.server 5500

4. Open your browser:

   http://localhost:5500

Alternatively, use the VS Code Live Server extension.

## AI Tools Used

ChatGPT was used for project planning, coding assistance and understanding JavaScript functionality.

I reviewed the implementation and manually tested the main features.

## Manual Testing

- Checked that incomplete matches are excluded from statistics.
- Checked that empty scores are not treated as zero.
- Checked that teams without matches display No Data.
- Checked the points calculation and sorting.
- Checked LocalStorage and favourite team highlighting.
- Checked mobile responsiveness.

## Data Updates

All tournament teams and match results are maintained in matches.json.

Updating the JSON file does not require changes to the JavaScript code.

## Deployment

Hosted using GitHub Pages.
