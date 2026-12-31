function sortWorkoutsNewestFirst(workouts) {
  return [...workouts].sort((first, second) => {
    return second.date.localeCompare(first.date) || second.savedOrder - first.savedOrder;
  });
}

function createWorkoutHistory(container, messageElement, handlers) {
  if (!container || !messageElement || !handlers) {
    throw new TypeError("Workout history requires its list, message element, and handlers.");
  }

  function showMessage(message) {
    messageElement.textContent = message;
    messageElement.hidden = message.length === 0;
  }

  function render(workouts) {
    const fragment = document.createDocumentFragment();

    workouts.forEach((workout) => {
      const card = document.createElement("article");
      card.className = "workout-history-card";

      const heading = document.createElement("h2");
      heading.className = "workout-history-exercise";
      heading.textContent = workout.exercise;
      card.append(heading);

      const details = document.createElement("p");
      details.className = "workout-history-details";
      details.textContent =
        `${workout.date} · ${workout.muscleGroup} · ${workout.weight} kg · ` +
        `Set reps: ${workout.reps.join(", ")}`;
      card.append(details);

      const repRange = document.createElement("p");
      repRange.className = "workout-history-details";
      repRange.textContent = workout.repRange
        ? `Rep range: ${workout.repRange.min}–${workout.repRange.max}`
        : "Rep range: none";
      card.append(repRange);

      if (workout.isPersonalRecord) {
        const badge = document.createElement("span");
        badge.className = "personal-record-badge";
        badge.textContent = "Personal record";
        card.append(badge);
      }

      if (workout.suggestedWeight !== null) {
        const suggestion = document.createElement("p");
        suggestion.className = "workout-history-suggestion";
        suggestion.textContent =
          `Next time you perform this exercise, try ${workout.suggestedWeight} kg.`;
        card.append(suggestion);
      }

      const actions = document.createElement("div");
      actions.className = "workout-history-actions";
      for (const [action, label, className] of [
        ["edit", "Edit", "secondary-button"],
        ["delete", "Delete", "danger-button"],
      ]) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = className;
        button.dataset.action = action;
        button.dataset.workoutId = workout.id;
        button.textContent = label;
        actions.append(button);
      }
      card.append(actions);
      fragment.append(card);
    });

    container.replaceChildren(fragment);
    showMessage(workouts.length === 0 ? "No workouts saved yet." : "");
  }

  container.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action][data-workout-id]");
    if (!button || !container.contains(button)) {
      return;
    }

    const handler = button.dataset.action === "edit" ? handlers.onEdit : handlers.onDelete;
    if (typeof handler === "function") {
      handler(button.dataset.workoutId);
    }
  });

  return {
    render,
    showError(message) {
      container.replaceChildren();
      showMessage(message);
    },
  };
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { createWorkoutHistory, sortWorkoutsNewestFirst };
} else {
  globalThis.createWorkoutHistory = createWorkoutHistory;
  globalThis.sortWorkoutsNewestFirst = sortWorkoutsNewestFirst;
}
