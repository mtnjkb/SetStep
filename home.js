const homeQuote = document.getElementById("home-quote");
const homeWorkoutCount = document.getElementById("home-workout-count");
const homePersonalRecords = document.getElementById("home-personal-records");
const homeProgressionSuggestions = document.getElementById("home-progression-suggestions");
const homeMessage = document.getElementById("home-message");
const homeAddWorkoutButton = document.getElementById("home-add-workout");
let homeWorkoutStore;

function getLocalDateString(date = new Date()) {
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function renderHomeList(container, items, emptyMessage, getItemText) {
  const listItems = items.map((item) => {
    const element = document.createElement("li");
    element.textContent = getItemText(item);
    return element;
  });

  if (listItems.length === 0) {
    const element = document.createElement("li");
    element.textContent = emptyMessage;
    element.className = "home-list-empty";
    listItems.push(element);
  }

  container.replaceChildren(...listItems);
}

function getHomeWorkoutStore() {
  if (!homeWorkoutStore) {
    homeWorkoutStore = createWorkoutStore();
  }
  return homeWorkoutStore;
}

function refreshHome() {
  const today = getLocalDateString();
  homeQuote.textContent = `“${getDailyMotivationalQuote(today)}”`;

  try {
    const summary = calculateHomeSummary(getHomeWorkoutStore().readWorkouts(), today);
    homeWorkoutCount.textContent = String(summary.workoutCountThisWeek);
    renderHomeList(
      homePersonalRecords,
      summary.personalRecords,
      "No personal records yet. Log a workout to set your first one.",
      (workout) => `${workout.exercise} — ${workout.weight} kg · ${workout.date}`,
    );
    renderHomeList(
      homeProgressionSuggestions,
      summary.progressionSuggestions,
      "No next-weight suggestions yet. Keep logging your sets and reps.",
      ({ exercise, suggestedWeight }) => `${exercise} — try ${suggestedWeight} kg next time.`,
    );
    homeMessage.textContent = "";
  } catch (error) {
    console.error("Could not refresh the Home screen.", error);
    homeWorkoutCount.textContent = "—";
    homePersonalRecords.replaceChildren();
    homeProgressionSuggestions.replaceChildren();
    homeMessage.textContent =
      "SetStep could not load your Home summary. Browser storage may be unavailable or saved workout data may be damaged; no saved data was changed.";
  }
}

homeAddWorkoutButton.addEventListener("click", () => {
  document.querySelector(".primary-navigation [data-view='workout']").click();
});

document.addEventListener("setstep:workouts-changed", refreshHome);
window.addEventListener("storage", (event) => {
  if (event.key === "setstep.workouts") {
    refreshHome();
  }
});

refreshHome();

