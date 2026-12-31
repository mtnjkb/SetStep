const workoutForm = document.getElementById("workout-form");
const workoutDateInput = document.getElementById("workout-date");
const exerciseInput = document.getElementById("workout-exercise");
const exerciseOtherField = document.getElementById("workout-exercise-other-field");
const exerciseOtherInput = document.getElementById("workout-exercise-other");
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
const cancelEditButton = document.getElementById("cancel-edit-button");
const saveAnywayButton = document.getElementById("save-anyway-button");
const cancelSaveButton = document.getElementById("cancel-save-button");
const workoutResult = document.getElementById("workout-result");
const workoutPrResult = document.getElementById("workout-pr-result");
const workoutProgressionResult = document.getElementById("workout-progression-result");
const workoutHistory = createWorkoutHistory(
  document.getElementById("workout-history-list"),
  document.getElementById("workout-history-message"),
  {
    onEdit: beginWorkoutEdit,
    onDelete: deleteWorkoutFromHistory,
  },
);

const validationErrorIds = {
  date: "date-error",
  exercise: "exercise-error",
  muscleGroup: "muscleGroup-error",
  weight: "weight-error",
  sets: "sets-error",
  repRange: "repRange-error",
};
const MAX_REP_FIELDS = 20;

let workoutStore;
let pendingWorkout;
let pendingWorkoutId;
let editingWorkoutId;
let renderedRepCount = 0;
const OTHER_EXERCISE_VALUE = "other";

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

function notifyWorkoutsChanged() {
  document.dispatchEvent(new Event("setstep:workouts-changed"));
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
        : field === "exercise"
          ? [exerciseInput.value === OTHER_EXERCISE_VALUE ? exerciseOtherInput : exerciseInput]
          : [
              document.getElementById(
                `workout-${field === "muscleGroup" ? "muscle-group" : field}`,
              ),
            ];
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
  pendingWorkoutId = undefined;
  recoveryWarning.hidden = true;
  saveWorkoutButton.hidden = false;
}

function resetForm() {
  editingWorkoutId = undefined;
  clearValidationErrors();
  clearRecoveryWarning();
  workoutForm.reset();
  updateExerciseField();
  workoutDateInput.value = localDateValue(new Date());
  renderRepFields(0);
  formMessage.textContent = "";
  workoutResult.hidden = true;
  saveWorkoutButton.textContent = "Save workout";
  cancelEditButton.hidden = true;
}

function renderWorkoutHistory(workouts) {
  const personalRecordIds = new Set(findPersonalRecordIds(workouts));
  const historyWorkouts = sortWorkoutsNewestFirst(workouts).map((workout) => ({
    ...workout,
    isPersonalRecord: personalRecordIds.has(workout.id),
    suggestedWeight: suggestProgression(workout),
  }));
  workoutHistory.render(historyWorkouts);
}

function showHistoryError(message, error) {
  console.error(message, error);
  workoutHistory.showError(message);
}

function refreshWorkoutHistory() {
  try {
    renderWorkoutHistory(getWorkoutStore().readWorkouts());
  } catch (error) {
    showHistoryError(
      "SetStep could not load saved workouts. Browser storage may be unavailable or saved workout data may be damaged; no saved data was changed.",
      error,
    );
  }
}

function beginWorkoutEdit(id) {
  let workouts;
  try {
    workouts = getWorkoutStore().readWorkouts();
  } catch (error) {
    showHistoryError(
      "SetStep could not load this workout. Browser storage may be unavailable or saved workout data may be damaged; no saved data was changed.",
      error,
    );
    return;
  }

  const workout = workouts.find((item) => item.id === id);
  if (!workout) {
    workoutHistory.showError(
      "This workout is no longer available. Refresh the history and try again.",
    );
    return;
  }

  editingWorkoutId = workout.id;
  clearRecoveryWarning();
  clearValidationErrors();
  formMessage.textContent = "";
  workoutResult.hidden = true;
  workoutDateInput.value = workout.date;
  exerciseInput.value = workout.exercise;
  muscleGroupInput.value = workout.muscleGroup;
  weightInput.value = String(workout.weight);
  const isPresetExercise = Array.from(exerciseInput.options).some(
    (option) => option.value === workout.exercise && option.value !== OTHER_EXERCISE_VALUE,
  );
  exerciseInput.value = isPresetExercise ? workout.exercise : OTHER_EXERCISE_VALUE;
  exerciseOtherInput.value = isPresetExercise ? "" : workout.exercise;
  updateExerciseField();
  setsInput.value = String(workout.reps.length);
  renderRepFields(workout.reps.length);
  Array.from(repFields.querySelectorAll("input")).forEach((input, index) => {
    input.value = String(workout.reps[index]);
  });
  repRangeMinInput.value = workout.repRange ? String(workout.repRange.min) : "";
  repRangeMaxInput.value = workout.repRange ? String(workout.repRange.max) : "";
  saveWorkoutButton.textContent = "Update workout";
  cancelEditButton.hidden = false;
  document.querySelector(".primary-navigation [data-view=\"workout\"]").click();
  workoutDateInput.focus();
}

function deleteWorkoutFromHistory(id) {
  let workouts;
  try {
    workouts = getWorkoutStore().readWorkouts();
  } catch (error) {
    showHistoryError(
      "SetStep could not load saved workouts. Browser storage may be unavailable or saved workout data may be damaged; no saved data was changed.",
      error,
    );
    return;
  }

  const workout = workouts.find((item) => item.id === id);
  if (!workout) {
    try {
      renderWorkoutHistory(workouts);
    } catch (error) {
      showHistoryError("SetStep could not refresh the workout history.", error);
    }
    return;
  }

  if (!window.confirm(`Delete ${workout.exercise} from ${workout.date}?`)) {
    return;
  }

  try {
    workouts = getWorkoutStore().deleteWorkout(id);
  } catch (error) {
    showHistoryError(
      "SetStep could not delete this workout. It has not been removed; browser storage may be unavailable or saved workout data may be damaged.",
      error,
    );
    return;
  }

  notifyWorkoutsChanged();

  if (editingWorkoutId === id) {
    resetForm();
  }

  try {
    renderWorkoutHistory(workouts);
  } catch (error) {
    showHistoryError(
      "The workout was deleted, but SetStep could not refresh the history.",
      error,
    );
  }
}

function collectRawValues() {
  const repRange = {
    min: repRangeMinInput.value,
    max: repRangeMaxInput.value,
  };

  return {
    date: workoutDateInput.value,
    exercise:
      exerciseInput.value === OTHER_EXERCISE_VALUE
        ? exerciseOtherInput.value
        : exerciseInput.value,
    muscleGroup: muscleGroupInput.value,
    weight: weightInput.value,
    sets: setsInput.value,
    reps: Array.from(repFields.querySelectorAll("input")).map((input) => input.value),
    repRange,
  };
}

function renderRepFields(count) {
  const safeCount = Math.min(count, MAX_REP_FIELDS);
  const currentValues = Array.from(repFields.querySelectorAll("input")).map(
    (input) => input.value,
  );
  const fragment = document.createDocumentFragment();

  for (let index = 0; index < safeCount; index += 1) {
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
  renderedRepCount = safeCount;
  repFieldsHelp.hidden = safeCount > 0;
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

function updateExerciseField() {
  const isOtherExercise = exerciseInput.value === OTHER_EXERCISE_VALUE;
  exerciseOtherField.hidden = !isOtherExercise;
  exerciseOtherInput.required = isOtherExercise;
  if (!isOtherExercise) {
    exerciseOtherInput.value = "";
  }
}

function showStorageError(message, error) {
  console.error(message, error);
  formMessage.textContent = message;
}

function showSavedResults(workouts, workoutId) {
  const savedWorkout = workouts.find((workout) => workout.id === workoutId);

  try {
    if (!savedWorkout) {
      throw new Error("The saved workout could not be found.");
    }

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
    if (isPersonalRecord) {
      celebratePersonalRecordResult(workoutResult);
    }
    formMessage.textContent =
      editingWorkoutId === undefined
        ? "Workout saved successfully."
        : "Workout updated successfully.";
  } catch (error) {
    console.error("Could not calculate workout results.", error);
    formMessage.textContent =
      editingWorkoutId === undefined
        ? "Workout saved, but its results could not be calculated."
        : "Workout updated, but its results could not be calculated.";
  }
}

function saveWorkout(workout, workoutId = editingWorkoutId) {
  clearRecoveryWarning();

  let workouts;
  try {
    workouts =
      workoutId === undefined
        ? getWorkoutStore().addWorkout(workout)
        : getWorkoutStore().updateWorkout(workoutId, workout);
  } catch (error) {
    showStorageError(
      "SetStep could not save this workout. No changes were made; browser storage may be unavailable or saved workout data may be damaged.",
      error,
    );
    return;
  }

  notifyWorkoutsChanged();

  showSavedResults(workouts, workoutId ?? workouts[workouts.length - 1].id);
  if (workoutId !== undefined) {
    editingWorkoutId = undefined;
    cancelEditButton.hidden = true;
    saveWorkoutButton.textContent = "Save workout";
  }
  try {
    renderWorkoutHistory(workouts);
  } catch (error) {
    showHistoryError(
      "The workout was saved, but SetStep could not refresh the history.",
      error,
    );
  }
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
      "SetStep could not read saved workouts. This workout was not saved; browser storage may be unavailable or saved workout data may be damaged.",
      error,
    );
    return;
  }

  let needsRecoveryConfirmation;
  try {
    needsRecoveryConfirmation = shouldShowRecoveryWarning(existingWorkouts, {
      ...validation.workout,
      id: editingWorkoutId ?? Symbol("pending-workout"),
    });
  } catch (error) {
    console.error("Could not check the recovery rule.", error);
    formMessage.textContent =
      "SetStep could not check recovery for this workout. It was not saved.";
    return;
  }

  if (needsRecoveryConfirmation) {
    pendingWorkout = validation.workout;
    pendingWorkoutId = editingWorkoutId;
    recoveryWarning.hidden = false;
    saveWorkoutButton.hidden = true;
    saveAnywayButton.focus();
    return;
  }

  saveWorkout(validation.workout);
}

workoutDateInput.value = localDateValue(new Date());
setsInput.addEventListener("input", updateRepFields);
exerciseInput.addEventListener("change", updateExerciseField);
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
    saveWorkout(workout, pendingWorkoutId);
  }
});

cancelSaveButton.addEventListener("click", () => {
  clearRecoveryWarning();
  formMessage.textContent = "Save cancelled. Your workout was not saved.";
});

cancelEditButton.addEventListener("click", () => {
  resetForm();
  formMessage.textContent = "Edit cancelled. No changes were saved.";
});

renderRepFields(0);
refreshWorkoutHistory();
