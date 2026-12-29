const navigationButtons = document.querySelectorAll("[data-view]");
const views = document.querySelectorAll("[data-view-panel]");

navigationButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const selectedView = button.dataset.view;

    views.forEach((view) => {
      view.hidden = view.dataset.viewPanel !== selectedView;
    });

    navigationButtons.forEach((navigationButton) => {
      const isActive = navigationButton === button;
      navigationButton.classList.toggle("is-active", isActive);

      if (isActive) {
        navigationButton.setAttribute("aria-current", "page");
      } else {
        navigationButton.removeAttribute("aria-current");
      }
    });
  });
});
