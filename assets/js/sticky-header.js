const header = document.querySelector(".head");
const headTop = document.querySelector(".head-top");
const gapElement = document.querySelector(".gap-div");
const scrollContainer = document.getElementById("main-scroll") || window;

let isCompact = false;
let isGapHidden = false;

function getScrollY() {
  return scrollContainer === window
    ? window.scrollY
    : scrollContainer.scrollTop;
}

function updateHeader() {
  const scrollY = getScrollY();

  // Match Daraz: collapse immediately on any scroll
  if (scrollY > 0) isCompact = true;
  else if (scrollY === 0) isCompact = false;

  if (scrollY > 0) isGapHidden = true;
  else if (scrollY === 0) isGapHidden = false;

  if (gapElement) {
    gapElement.classList.toggle("gap-hidden", isGapHidden);
  }

  if (headTop) {
    headTop.classList.toggle("head-top-hidden", isCompact);
    // Close the burger panel when the bar collapses on scroll.
    if (isCompact) {
      headTop.classList.remove("head-top-open");
      const burger = headTop.querySelector(".head-top-burger");
      if (burger) burger.setAttribute("aria-expanded", "false");
    }
  }

  if (header) {
    header.classList.toggle("head-compact", isCompact);
  }
}

if (header || headTop || gapElement) {
  updateHeader();
  scrollContainer.addEventListener("scroll", updateHeader, { passive: true });
}
