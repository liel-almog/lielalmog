function initResumeDialog() {
  const dialog = document.querySelector<HTMLDialogElement>("#resume-dialog");
  if (!dialog) return;

  // iPadOS can report a desktop Mac user agent, including with a trackpad.
  const isMobileDevice =
    /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    (/Macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const preview = dialog.querySelector<HTMLElement>("[data-resume-preview]");
  // Contents of a <template> stay inert, so selecting one won't load the image or PDF.
  const template = dialog.querySelector<HTMLTemplateElement>(
    isMobileDevice ? "[data-resume-image]" : "[data-resume-pdf]",
  );

  const visualViewport = window.visualViewport;
  if (isMobileDevice && preview && visualViewport) {
    const updateZoomScrolling = () => {
      // Containment also blocks Android from panning the pinch-zoomed viewport.
      preview.style.overscrollBehavior = visualViewport.scale > 1 ? "auto" : "";
    };
    visualViewport.addEventListener("resize", updateZoomScrolling);
    updateZoomScrolling();
  }

  let previousOverflow = "";

  document
    .querySelectorAll<HTMLAnchorElement>("[data-resume-dialog]")
    .forEach((link) => {
      link.setAttribute("aria-haspopup", "dialog");
      link.setAttribute("aria-controls", dialog.id);
      link.addEventListener("click", (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
          return;
        event.preventDefault();
        if (dialog.open) return;

        if (event.detail > 0) link.blur();
        previousOverflow = document.documentElement.style.overflow;
        // The first replacement detaches both templates from the DOM. This handler
        // keeps a reference to the selected one and clones its contents on each open.
        if (preview && template) preview.replaceChildren(template.content.cloneNode(true));
        dialog.showModal();
        dialog.focus({ preventScroll: true });
        document.documentElement.style.overflow = "hidden";
      });
    });

  dialog.addEventListener("close", () => {
    if (dialog.open) return;
    // Remove the active image or PDF viewer while the dialog is closed.
    preview?.replaceChildren();
    document.documentElement.style.overflow = previousOverflow;
  });

  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    const outside =
      event.clientX < bounds.left ||
      event.clientX > bounds.right ||
      event.clientY < bounds.top ||
      event.clientY > bounds.bottom;
    if (outside) dialog.close();
  });
}

initResumeDialog();
