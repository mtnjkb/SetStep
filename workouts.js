const WORKOUTS_STORAGE_KEY = "setstep.workouts";
const WORKOUTS_STORAGE_VERSION = 1;
const workoutValidator =
  typeof module !== "undefined" && module.exports
    ? require("./validation.js").validateWorkout
    : globalThis.validateWorkout;

function formatLocalDate(date) {
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseLocalDate(date) {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new RangeError("Sample date must be a valid YYYY-MM-DD date.");
  }

  const [year, month, day] = date.split("-").map(Number);
  const localDate = new Date(0);
  localDate.setFullYear(year, month - 1, day);
  localDate.setHours(0, 0, 0, 0);

  if (
    localDate.getFullYear() !== year ||
    localDate.getMonth() !== month - 1 ||
    localDate.getDate() !== day
  ) {
    throw new RangeError("Sample date must be a valid YYYY-MM-DD date.");
  }

  return localDate;
}

function createSampleState(today = formatLocalDate(new Date())) {
  const todayDate = parseLocalDate(today);
  const yesterdayDate = new Date(todayDate);
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterday = formatLocalDate(yesterdayDate);
  const todayString = formatLocalDate(todayDate);

  return {
    version: WORKOUTS_STORAGE_VERSION,
    nextSavedOrder: 4,
    workouts: [
      {
        id: "sample-bench-60",
        savedOrder: 1,
        date: yesterday,
        exercise: "Bench Press",
        muscleGroup: "Chest",
        weight: 60,
        reps: [12, 12, 12],
        repRange: { min: 8, max: 12 },
      },
      {
        id: "sample-bench-62-5",
        savedOrder: 2,
        date: todayString,
        exercise: "Bench Press",
        muscleGroup: "Chest",
        weight: 62.5,
        reps: [10, 10, 10],
        repRange: { min: 8, max: 12 },
      },
      {
        id: "sample-squat",
        savedOrder: 3,
        date: todayString,
        exercise: "Squat",
        muscleGroup: "Legs",
        weight: 80,
        reps: [10, 10, 10],
        repRange: { min: 6, max: 10 },
      },
    ],
  };
}

function createWorkoutId() {
  const cryptoProvider = globalThis.crypto;

  if (!cryptoProvider || typeof cryptoProvider.randomUUID !== "function") {
    throw new Error("A UUID generator is not available.");
  }

  return cryptoProvider.randomUUID();
}

function validateStoredWorkoutContent(workout) {
  const reps = Array.isArray(workout.reps)
    ? workout.reps.map((rep) => (typeof rep === "number" ? String(rep) : rep))
    : workout.reps;
  const repRange =
    workout.repRange !== null &&
    typeof workout.repRange === "object" &&
    !Array.isArray(workout.repRange)
      ? {
          min:
            typeof workout.repRange.min === "number"
              ? String(workout.repRange.min)
              : workout.repRange.min,
          max:
            typeof workout.repRange.max === "number"
              ? String(workout.repRange.max)
              : workout.repRange.max,
        }
      : workout.repRange;
  const validation = workoutValidator({
    date: workout.date,
    exercise: workout.exercise,
    muscleGroup: workout.muscleGroup,
    weight: typeof workout.weight === "number" ? String(workout.weight) : workout.weight,
    sets: Array.isArray(workout.reps) ? String(workout.reps.length) : undefined,
    reps,
    repRange,
  });

  if (!validation.ok) {
    const messages = Object.values(validation.errors).flat();
    throw new TypeError(`Stored workout content is invalid: ${messages.join(" ")}`);
  }
}

function createWorkoutStore(storage, options = {}) {
  let workoutStorage;

  try {
    workoutStorage = storage === undefined ? globalThis.localStorage : storage;
  } catch (error) {
    throw new Error("Unable to access localStorage.", { cause: error });
  }

  if (
    workoutStorage === null ||
    typeof workoutStorage !== "object" ||
    typeof workoutStorage.getItem !== "function" ||
    typeof workoutStorage.setItem !== "function"
  ) {
    throw new TypeError("Workout storage must provide getItem and setItem methods.");
  }

  const createId = options.createId === undefined ? createWorkoutId : options.createId;
  if (typeof createId !== "function") {
    throw new TypeError("The workout ID generator must be a function.");
  }

  function saveState(state) {
    let serializedState;

    try {
      serializedState = JSON.stringify(state);
    } catch (error) {
      throw new Error("Unable to serialize workouts for localStorage.", { cause: error });
    }

    try {
      workoutStorage.setItem(WORKOUTS_STORAGE_KEY, serializedState);
    } catch (error) {
      throw new Error("Unable to save workouts to localStorage.", { cause: error });
    }
  }

  function loadState() {
    let serializedState;

    try {
      serializedState = workoutStorage.getItem(WORKOUTS_STORAGE_KEY);
    } catch (error) {
      throw new Error("Unable to read workouts from localStorage.", { cause: error });
    }

    if (serializedState === null) {
      const initialState = createSampleState(options.today);
      saveState(initialState);
      return initialState;
    }

    let state;
    try {
      state = JSON.parse(serializedState);
    } catch (error) {
      throw new SyntaxError("Stored workouts contain invalid JSON.", { cause: error });
    }

    if (
      state === null ||
      typeof state !== "object" ||
      Array.isArray(state) ||
      state.version !== WORKOUTS_STORAGE_VERSION ||
      !Array.isArray(state.workouts) ||
      !Number.isInteger(state.nextSavedOrder) ||
      state.nextSavedOrder < 1
    ) {
      throw new TypeError("Stored workouts have an invalid data format.");
    }

    let nextSavedOrder = state.nextSavedOrder;
    for (const workout of state.workouts) {
      if (
        workout === null ||
        typeof workout !== "object" ||
        Array.isArray(workout) ||
        workout.id === undefined ||
        workout.id === null ||
        !Number.isInteger(workout.savedOrder) ||
        workout.savedOrder < 1
      ) {
        throw new TypeError("Stored workout metadata is invalid.");
      }

      validateStoredWorkoutContent(workout);
      nextSavedOrder = Math.max(nextSavedOrder, workout.savedOrder + 1);
    }

    return { ...state, nextSavedOrder };
  }

  function readWorkouts() {
    return loadState().workouts;
  }

  function addWorkout(workout) {
    const state = loadState();
    const id = createId();

    if (id === undefined || id === null || state.workouts.some((item) => item.id === id)) {
      throw new Error("The workout ID generator returned a missing or duplicate ID.");
    }

    const nextState = {
      ...state,
      nextSavedOrder: state.nextSavedOrder + 1,
      workouts: [...state.workouts, { ...workout, id, savedOrder: state.nextSavedOrder }],
    };

    saveState(nextState);
    return nextState.workouts;
  }

  function updateWorkout(id, workout) {
    const state = loadState();
    const workoutIndex = state.workouts.findIndex((item) => item.id === id);

    if (workoutIndex === -1) {
      throw new Error(`Workout with id "${id}" was not found.`);
    }

    const existingWorkout = state.workouts[workoutIndex];
    const updatedWorkouts = [...state.workouts];
    updatedWorkouts[workoutIndex] = {
      ...workout,
      id: existingWorkout.id,
      savedOrder: existingWorkout.savedOrder,
    };

    const nextState = { ...state, workouts: updatedWorkouts };
    saveState(nextState);
    return nextState.workouts;
  }

  function deleteWorkout(id) {
    const state = loadState();
    const workoutIndex = state.workouts.findIndex((item) => item.id === id);

    if (workoutIndex === -1) {
      throw new Error(`Workout with id "${id}" was not found.`);
    }

    const nextState = {
      ...state,
      workouts: state.workouts.filter((item) => item.id !== id),
    };

    saveState(nextState);
    return nextState.workouts;
  }

  return { readWorkouts, addWorkout, updateWorkout, deleteWorkout };
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { createWorkoutStore };
} else {
  globalThis.createWorkoutStore = createWorkoutStore;
}
