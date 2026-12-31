const workoutForm = document.getElementById("workout-form");
const workoutDateInput = document.getElementById("workout-date");
const exerciseInput = document.getElementById("workout-exercise");
const muscleGroupInput = document.getElementById("workout-muscle-group");
const weightInput = document.getElementById("workout-weight");
const setsInput = document.getElementById("workout-sets");
const repRangeMinInput = document.getElementById("rep-range-min");
const repRangeMaxInput = document.getElementById("rep-range-max");
const repFields = document.getElementById("rep-fields");
const repFieldsHelp = document.getElementById("rep-fields-help");
const formMessage = document.getElementById("form-message");
const recoveryWarning = document.getElementById("recovery-warning");
const saveWorkoutButton = document.getElementById("save-workout-button");
const saveAnywayButton = document.getElementById("save-anyway-button");
const cancelSaveButton = document.getElementById("cancel-save-button");
const workoutResult = document.getElementById("workout-result");
const workoutPrResult = document.getElementById("workout-pr-result");
const workoutProgressionResult = document.getElementById("workout-progression-result");

const validationErrorIds = {
  date: "date-error",
  exercise: "exercise-error",
  muscleGroup: "muscleGroup-error",
  weight: "weight-error",
  sets: "sets-error",
  repRange: "repRange-error",
};

let workoutStore;
let pendingWorkout;
let renderedRepCount = 0;

function localDateValue(date) {
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getWorkoutStore() {
  if (!workoutStore) {
    workoutStore = createWorkoutStore();
  }
  return workoutStore;
}

function clearValidationErrors() {
  workoutForm.querySelectorAll(".field-error").forEach((error) => {
    error.textContent = "";
    error.hidden = true;
  });
  workoutForm.querySelectorAll("[aria-invalid='true']").forEach((input) => {
    input.removeAttribute("aria-invalid");
  });
}

function showFieldError(id, messages, inputs = []) {
  const error = document.getElementById(id);
  error.textContent = messages.join(" ");
  error.hidden = messages.length === 0;
  inputs.forEach((input) => {
    if (messages.length > 0) {
      input.setAttribute("aria-invalid", "true");
    } else {
      input.removeAttribute("aria-invalid");
    }
  });
}

function renderValidationErrors(errors) {
  clearValidationErrors();

  for (const [field, id] of Object.entries(validationErrorIds)) {
    const messages = errors[field] || [];
    const inputs =
      field === "repRange"
        ? [repRangeMinInput, repRangeMaxInput]
        : [document.getElementById(`workout-${field === "muscleGroup" ? "muscle-group" : field}`)];
    showFieldError(id, messages, inputs);
  }

  const repMessages = errors.reps || [];
  const groupMessages = [];
  const messagesBySet = new Map();

  repMessages.forEach((message) => {
    const match = /^Reps for set (\d+)/.exec(message);
    if (match) {
      const index = Number(match[1]) - 1;
      const setMessages = messagesBySet.get(index) || [];
      setMessages.push(message);
      messagesBySet.set(index, setMessages);
    } else {
      groupMessages.push(message);
    }
  });

  messagesBySet.forEach((messages, index) => {
    showFieldError(`rep-error-${index}`, messages, [document.getElementById(`rep-count-${index}`)]);
  });
  showFieldError("reps-list-error", groupMessages);

  if (errors.form) {
    formMessage.textContent = errors.form.join(" ");
  }
}

function clearRecoveryWarning() {
  pendingWorkout = undefined;
  recoveryWarning.hidden = true;
  saveWorkoutButton.hidden = false;
}

function collectRawValues() {
  const repRange = {
    min: repRangeMinInput.value,
    max: repRangeMaxInput.value,
  };

  return {
    date: workoutDateInput.value,
    exercise: exerciseInput.value,
    muscleGroup: muscleGroupInput.value,
    weight: weightInput.value,
    sets: setsInput.value,
    reps: Array.from(repFields.querySelectorAll("input")).map((input) => input.value),
    repRange,
  };
}

function renderRepFields(count) {
  const currentValues = Array.from(repFields.querySelectorAll("input")).map(
    (input) => input.value,
  );
  const fragment = document.createDocumentFragment();

  for (let index = 0; index < count; index += 1) {
    const field = document.createElement("div");
    field.className = "form-field";

    const label = document.createElement("label");
    label.htmlFor = `rep-count-${index}`;
    label.textContent = `Set ${index + 1} reps`;

    const input = document.createElement("input");
    input.className = "form-control set-reps-input";
    input.id = `rep-count-${index}`;
    input.name = `reps-${index + 1}`;
    input.type = "text";
    input.inputMode = "numeric";
    input.autocomplete = "off";
    input.required = true;
    input.setAttribute("aria-describedby", `rep-error-${index}`);
    input.value = currentValues[index] || "";

    const error = document.createElement("p");
    error.className = "field-error";
    error.id = `rep-error-${index}`;
    error.hidden = true;

    field.append(label, input, error);
    fragment.append(field);
  }

  repFields.replaceChildren(fragment);
  renderedRepCount = count;
  repFieldsHelp.hidden = count > 0;
}

function updateRepFields() {
  const value = setsInput.value.trim();
  if (!/^\d+$/.test(value)) {
    return;
  }

  const count = Number(value);
  if (!Number.isSafeInteger(count) || count < 1 || count === renderedRepCount) {
    return;
  }

  renderRepFields(count);
}

function showStorageError(message, error) {
  console.error(message, error);
  formMessage.textContent = message;
}

function showSavedResults(workouts) {
  const savedWorkout = workouts[workouts.length - 1];

  try {
    const isPersonalRecord = findPersonalRecordIds(workouts).includes(savedWorkout.id);
    const suggestedWeight = suggestProgression(savedWorkout);

    workoutPrResult.textContent = isPersonalRecord
      ? "This workout is a new personal record."
      : "This workout is not a new personal record.";
    workoutProgressionResult.textContent =
      suggestedWeight === null
        ? "No progression suggestion for this workout."
        : `Next time you perform this exercise, try ${suggestedWeight} kg.`;
    workoutResult.hidden = false;
    formMessage.textContent = "Workout saved successfully.";
  } catch (error) {
    console.error("Could not calculate workout results.", error);
    formMessage.textContent = "Workout saved, but its results could not be calculated.";
  }
}

function saveWorkout(workout) {
  clearRecoveryWarning();

  let workouts;
  try {
    workouts = getWorkoutStore().addWorkout(workout);
  } catch (error) {
    showStorageError(
      "SetStep could not save this workout. It has not been added; check browser storage and try again.",
      error,
    );
    return;
  }

  showSavedResults(workouts);
}

function handleSubmit(event) {
  event.preventDefault();
  clearValidationErrors();
  clearRecoveryWarning();
  formMessage.textContent = "";
  workoutResult.hidden = true;

  const validation = validateWorkout(collectRawValues());
  if (!validation.ok) {
    renderValidationErrors(validation.errors);
    return;
  }

  let existingWorkouts;
  try {
    existingWorkouts = getWorkoutStore().readWorkouts();
  } catch (error) {
    showStorageError(
      "SetStep could not read saved workouts. This workout was not saved; check browser storage and try again.",
      error,
    );
    return;
  }

  let needsRecoveryConfirmation;
  try {
    needsRecoveryConfirmation = shouldShowRecoveryWarning(existingWorkouts, {
      ...validation.workout,
      id: Symbol("pending-workout"),
    });
  } catch (error) {
    console.error("Could not check the recovery rule.", error);
    formMessage.textContent =
      "SetStep could not check recovery for this workout. It was not saved.";
    return;
  }

  if (needsRecoveryConfirmation) {
    pendingWorkout = validation.workout;
    recoveryWarning.hidden = false;
    saveWorkoutButton.hidden = true;
    saveAnywayButton.focus();
    return;
  }

  saveWorkout(validation.workout);
}

workoutDateInput.value = localDateValue(new Date());
setsInput.addEventListener("input", updateRepFields);
workoutForm.addEventListener("input", () => {
  clearValidationErrors();
  clearRecoveryWarning();
  formMessage.textContent = "";
  workoutResult.hidden = true;
});
workoutForm.addEventListener("submit", handleSubmit);

saveAnywayButton.addEventListener("click", () => {
  if (pendingWorkout) {
    const workout = pendingWorkout;
    saveWorkout(workout);
  }
});

cancelSaveButton.addEventListener("click", () => {
  clearRecoveryWarning();
  formMessage.textContent = "Save cancelled. Your workout was not saved.";
});

renderRepFields(0);

try {
  getWorkoutStore().readWorkouts();
} catch (error) {
  showStorageError(
    "SetStep could not load saved workouts. Check browser storage or the stored data, then try again.",
    error,
  );
}
