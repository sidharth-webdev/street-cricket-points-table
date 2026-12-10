
// 1. SELECT HTML ELEMENTS


const pointsTableBody = document.getElementById("pointsTableBody");
const matchResults = document.getElementById("matchResults");

const totalTeamsElement = document.getElementById("totalTeams");
const completedMatchesElement = document.getElementById("completedMatches");
const pendingMatchesElement = document.getElementById("pendingMatches");

const tournamentTitle = document.getElementById("tournamentTitle");

const welcomeModal = document.getElementById("welcomeModal");
const nicknameForm = document.getElementById("nicknameForm");
const favouriteForm = document.getElementById("favouriteForm");

const nicknameInput = document.getElementById("nickname");
const favouriteTeamSelect = document.getElementById("favouriteTeam");

const stepIndicator = document.getElementById("stepIndicator");
const backButton = document.getElementById("backButton");

const changeProfileBtn = document.getElementById("changeProfileBtn");
const welcomeText = document.getElementById("welcomeText");

const errorMessage = document.getElementById("errorMessage");


// 2. APPLICATION VARIABLES

const STORAGE_KEY = "streetCricketVisitor";

let tournamentData = null;
let visitorNickname = "";
let favouriteTeam = "";


// 3. CHECK COMPLETE MATCH


function isMatchComplete(match) {

    const scoreAIsValid =
        typeof match.scoreA === "number" &&
        Number.isFinite(match.scoreA);

    const scoreBIsValid =
        typeof match.scoreB === "number" &&
        Number.isFinite(match.scoreB);

    return scoreAIsValid && scoreBIsValid;
}


// 4. LOAD JSON DATA


async function loadTournamentData() {

    try {

        const response = await fetch("./matches.json", {
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error("Unable to load matches.json");
        }

        const data = await response.json();

        if (
            !Array.isArray(data.teams) ||
            !Array.isArray(data.matches)
        ) {
            throw new Error("Invalid tournament JSON structure.");
        }

        if (data.teams.length === 0) {
            throw new Error("No teams found.");
        }

        if (new Set(data.teams).size !== data.teams.length) {
            throw new Error("Duplicate team names found.");
        }

        if (!data.matches.every(match =>
            data.teams.includes(match.teamA) &&
            data.teams.includes(match.teamB) &&
            match.teamA !== match.teamB
        )) {
            throw new Error("Invalid team in match data.");
        }

        tournamentData = data;

        tournamentTitle.textContent =
            data.tournament || "Street Cricket League";

        totalTeamsElement.textContent = data.teams.length;

        populateFavouriteTeams();

        calculatePointsTable();

        displayMatchResults();

        updateMatchSummary();

        initializeVisitor();

    } catch (error) {

        console.error(error);

        showError(
            "Could not load tournament data. Check matches.json and run a local server."
        );

        pointsTableBody.innerHTML = `
            <tr>
                <td colspan="8" class="loading">
                    Unable to load tournament data.
                </td>
            </tr>
        `;

        matchResults.innerHTML = `
            <p class="loading">Unable to load match results.</p>
        `;
    }
}


// 5. CALCULATE POINTS TABLE


function calculatePointsTable() {

    const teamStats = {};

    // Initialize all teams.

    tournamentData.teams.forEach(team => {

        teamStats[team] = {
            name: team,
            played: 0,
            won: 0,
            lost: 0,
            tied: 0,
            points: 0,
            runsScored: 0,
            runsConceded: 0,
            runDifference: 0
        };

    });


    // Process completed matches only.

    tournamentData.matches.forEach(match => {

        if (!isMatchComplete(match)) {
            return;
        }

        const teamA = teamStats[match.teamA];
        const teamB = teamStats[match.teamB];

        const scoreA = match.scoreA;
        const scoreB = match.scoreB;

        teamA.played++;
        teamB.played++;

        teamA.runsScored += scoreA;
        teamA.runsConceded += scoreB;

        teamB.runsScored += scoreB;
        teamB.runsConceded += scoreA;


        // Decide the winner.

        if (scoreA > scoreB) {

            teamA.won++;
            teamA.points += 2;

            teamB.lost++;

        } else if (scoreB > scoreA) {

            teamB.won++;
            teamB.points += 2;

            teamA.lost++;

        } else {

            teamA.tied++;
            teamB.tied++;

            teamA.points++;
            teamB.points++;

        }

    });


    // Calculate run difference.

    const teams = Object.values(teamStats);

    teams.forEach(team => {

        team.runDifference =
            team.runsScored - team.runsConceded;

    });


    // Sort teams.

    teams.sort((a, b) => {

        const aHasData = a.played > 0;
        const bHasData = b.played > 0;

        // Put teams with no completed matches last.

        if (aHasData !== bHasData) {
            return aHasData ? -1 : 1;
        }

        // First: points.

        if (b.points !== a.points) {
            return b.points - a.points;
        }

        // Second: run difference.

        if (b.runDifference !== a.runDifference) {
            return b.runDifference - a.runDifference;
        }

        // Third: alphabetical team name.

        return a.name.localeCompare(b.name);

    });


    renderPointsTable(teams);

}


// 6. RENDER POINTS TABLE


function renderPointsTable(teams) {

    pointsTableBody.innerHTML = "";

    teams.forEach((team, index) => {

        const hasData = team.played > 0;

        const isFavourite = team.name === favouriteTeam;

        const row = document.createElement("tr");

        if (isFavourite) {
            row.classList.add("favourite-row");
        }

        const noData = `<span class="no-data">No Data</span>`;

        const played = hasData ? team.played : noData;
        const won = hasData ? team.won : noData;
        const lost = hasData ? team.lost : noData;
        const tied = hasData ? team.tied : noData;
        const points = hasData ? team.points : noData;

        let runDifference = noData;

        if (hasData) {

            const prefix = team.runDifference > 0 ? "+" : "";

            const runClass =
                team.runDifference >= 0
                    ? "run-positive"
                    : "run-negative";

            runDifference = `
                <span class="${runClass}">
                    ${prefix}${team.runDifference}
                </span>
            `;
        }

        row.innerHTML = `
            <td class="position">${index + 1}</td>

            <td class="team-name">
                ${escapeHTML(team.name)}
                ${
                    isFavourite
                        ? '<span class="favourite-tag">★ FAVOURITE</span>'
                        : ''
                }
            </td>

            <td>${played}</td>
            <td>${won}</td>
            <td>${lost}</td>
            <td>${tied}</td>
            <td class="points">${points}</td>
            <td>${runDifference}</td>
        `;

        pointsTableBody.appendChild(row);

    });

}



// 7. DISPLAY MATCH RESULTS


function displayMatchResults() {

    matchResults.innerHTML = "";

    tournamentData.matches.forEach(match => {

        const isComplete = isMatchComplete(match);

        const card = document.createElement("article");

        card.className = "match-card";

        const scoreA = isComplete
            ? match.scoreA
            : (
                typeof match.scoreA === "number"
                    ? match.scoreA
                    : "—"
            );

        const scoreB = isComplete
            ? match.scoreB
            : (
                typeof match.scoreB === "number"
                    ? match.scoreB
                    : "—"
            );

        let resultText =
            "This match is excluded from the points table.";

        if (isComplete) {

            if (match.scoreA > match.scoreB) {

                resultText =
                    `${match.teamA} won by ${match.scoreA - match.scoreB} runs.`;

            } else if (match.scoreB > match.scoreA) {

                resultText =
                    `${match.teamB} won by ${match.scoreB - match.scoreA} runs.`;

            } else {

                resultText = "Match tied.";

            }
        }

        card.innerHTML = `
            <div class="match-header">
                <span class="match-number">
                    MATCH ${escapeHTML(match.match)}
                </span>

                <span class="match-status ${isComplete ? "" : "pending"}">
                    ${isComplete ? "COMPLETED" : "NO DATA"}
                </span>
            </div>

            <div class="match-teams">

                <div class="match-team">
                    ${escapeHTML(match.teamA)}
                    <div class="match-score">${scoreA}</div>
                </div>

                <span class="vs">VS</span>

                <div class="match-team">
                    ${escapeHTML(match.teamB)}
                    <div class="match-score">${scoreB}</div>
                </div>

            </div>

            <p class="match-result-text">
                ${escapeHTML(resultText)}
            </p>
        `;

        matchResults.appendChild(card);

    });

}


// 8. MATCH SUMMARY


function updateMatchSummary() {

    const completed = tournamentData.matches.filter(
        match => isMatchComplete(match)
    ).length;

    const pending = tournamentData.matches.length - completed;

    completedMatchesElement.textContent = completed;

    pendingMatchesElement.textContent = pending;

}


// 9. FAVOURITE TEAM DROPDOWN


function populateFavouriteTeams() {

    favouriteTeamSelect.innerHTML = `
        <option value="">Select a team</option>
    `;

    tournamentData.teams.forEach(team => {

        const option = document.createElement("option");

        option.value = team;
        option.textContent = team;

        favouriteTeamSelect.appendChild(option);

    });

}


// 10. INITIALIZE VISITOR


function initializeVisitor() {

    let savedProfile = null;

    try {

        const storedData = localStorage.getItem(STORAGE_KEY);

        savedProfile = storedData
            ? JSON.parse(storedData)
            : null;

    } catch (error) {

        console.warn("Could not read saved profile.");

    }

    const validProfile =
        savedProfile &&
        typeof savedProfile.nickname === "string" &&
        savedProfile.nickname.trim() !== "" &&
        typeof savedProfile.favouriteTeam === "string" &&
        tournamentData.teams.includes(savedProfile.favouriteTeam);

    if (validProfile) {

        visitorNickname = savedProfile.nickname;
        favouriteTeam = savedProfile.favouriteTeam;

        updateVisitorDisplay();
        calculatePointsTable();

        return;
    }

    openWelcomeModal();

}


// 11. OPEN WELCOME POPUP


function openWelcomeModal() {

    nicknameForm.classList.remove("hidden");
    favouriteForm.classList.add("hidden");

    stepIndicator.textContent = "STEP 1 OF 2";

    nicknameInput.value = visitorNickname;
    favouriteTeamSelect.value = favouriteTeam;

    welcomeModal.setAttribute("aria-hidden", "false");

    nicknameInput.focus();

}


// 12. NICKNAME SUBMISSION


nicknameForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const nickname = nicknameInput.value.trim();

    if (!nickname) {
        nicknameInput.focus();
        return;
    }

    visitorNickname = nickname;

    nicknameForm.classList.add("hidden");
    favouriteForm.classList.remove("hidden");

    stepIndicator.textContent = "STEP 2 OF 2";

    favouriteTeamSelect.focus();

});


// 13. BACK BUTTON


backButton.addEventListener("click", function() {

    favouriteForm.classList.add("hidden");
    nicknameForm.classList.remove("hidden");

    stepIndicator.textContent = "STEP 1 OF 2";

    nicknameInput.focus();

});


// 14. FAVOURITE TEAM SUBMISSION


favouriteForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const selectedTeam = favouriteTeamSelect.value;

    if (!selectedTeam) {
        favouriteTeamSelect.focus();
        return;
    }

    favouriteTeam = selectedTeam;

    const profile = {
        nickname: visitorNickname,
        favouriteTeam: favouriteTeam
    };

    try {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(profile)
        );

    } catch (error) {

        console.warn("Could not save visitor preferences.");

    }

    welcomeModal.setAttribute("aria-hidden", "true");

    updateVisitorDisplay();

    calculatePointsTable();

});


// 15. UPDATE VISITOR INFORMATION


function updateVisitorDisplay() {

    welcomeText.textContent =
        `Hello, ${visitorNickname}!`;

    favouriteTeamSelect.value = favouriteTeam;

}


// 16. EDIT PROFILE


changeProfileBtn.addEventListener("click", function() {

    openWelcomeModal();

});


// 17. ESCAPE HTML


function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, character => {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];

    });

}


// 18. ERROR MESSAGE


function showError(message) {

    errorMessage.textContent = message;

    errorMessage.classList.remove("hidden");

}

// 19. START APPLICATION


loadTournamentData();
