document.querySelectorAll(".project-more").forEach((link) => {
  link.addEventListener("click", () => {
    const details = document.querySelector(link.getAttribute("href"));
    if (details) requestAnimationFrame(() => details.focus({ preventScroll: true }));
  });
});
