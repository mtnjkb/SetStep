const viewControls = document.querySelectorAll("[data-view]");
const navigationButtons = document.querySelectorAll(".primary-navigation [data-view]");
const views = document.querySelectorAll("[data-view-panel]");

viewControls.forEach((button) => {
  button.addEventListener("click", () => {
    const selectedView = button.dataset.view;

    views.forEach((view) => {
      view.hidden = view.dataset.viewPanel !== selectedView;
    });

    navigationButtons.forEach((navigationButton) => {
      const isActive = navigationButton.dataset.view === selectedView;
      navigationButton.classList.toggle("is-active", isActive);

      if (isActive) {
        navigationButton.setAttribute("aria-current", "page");
      } else {
        navigationButton.removeAttribute("aria-current");
      }
    });

    if (selectedView === "history") {
      refreshWorkoutHistory();
    }
    if (selectedView === "home") {
      refreshHome();
    }
  });
});
