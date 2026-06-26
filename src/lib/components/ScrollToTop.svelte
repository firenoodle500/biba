<script lang="ts">
  import { onMount } from "svelte";

  let isVisible = $state(false);

  function checkScrollTop() {
    if (window.scrollY > 300) {
      isVisible = true;
    } else {
      isVisible = false;
    }
  }

  function scrollToTop() {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  onMount(() => {
    window.addEventListener("scroll", checkScrollTop);
    return () => window.removeEventListener("scroll", checkScrollTop);
  });
</script>

<button
  class="btn btn-circle btn-primary fixed bottom-6 right-6 z-50 shadow-lg transition-all duration-300"
  class:opacity-100={isVisible}
  class:pointer-events-none={!isVisible}
  class:opacity-0={!isVisible}
  onclick={scrollToTop}
  aria-label="Scroll to top"
>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    stroke-width="2.5"
    stroke="currentColor"
    class="h-6 w-6"
  >
    <path
      stroke-linecap="round"
      stroke-linejoin="round"
      d="M4.5 15.75l7.5-7.5 7.5 7.5"
    />
  </svg>
</button>
