<script lang="ts">
  import ScrollToTop from "$lib/components/ScrollToTop.svelte";
  import type { PageData } from "./$types";

  let { data }: { data: PageData } = $props();

  // svelte-ignore state_referenced_locally
  let terms = $state<typeof data.terms>([...data.terms]);
  let searchQuery = $state("");
  let isLoading = $state(false);
  let hasNextPage = $state(false);

  async function fetchPage(word: string, cursor: string) {
    const response = await fetch(`/api/terms?word=${word}&cursor=${cursor}`);
    if (!response.ok) throw new Error(`Failed to fetch terms`);

    const resData: {
      terms: typeof data.terms;
      hasNextPage: boolean;
    } = await response.json();

    return resData;
  }

  let timer: ReturnType<typeof setTimeout> | undefined;

  function handleFetchPage(isPaging = false) {
    timer && clearTimeout(timer);

    timer = setTimeout(async () => {
      isLoading = true;

      const response = await fetchPage(
        searchQuery,
        !isPaging ? "" : terms[terms.length - 1].id.toString(),
      );

      terms = !isPaging ? response.terms : [...terms, ...response.terms];
      hasNextPage = response.hasNextPage;

      isLoading = false;
    }, 500);
  }
</script>

<ScrollToTop />

<div class="w-full h-dvh flex flex-col">
  <div class="flex container mx-auto navbar bg-base-100 shadow-sm w-full">
    <div class="navbar-start flex-1">
      <a class="btn btn-ghost text-xl" href="/">BIBA</a>
    </div>
    <div class="navbar-center flex-4 items-center justify-center">
      <input
        type="text"
        placeholder="Search"
        class="input input-bordered w-full max-w-sm md:max-w-md lg:max-w-lg xl:max-w-xl"
        bind:value={searchQuery}
        oninput={() => handleFetchPage()}
      />
    </div>
    <div class="navbar-end flex-1">
      <div class="dropdown dropdown-end">
        <div tabindex="0" role="button" class="btn btn-ghost btn-circle avatar">
          <div class="w-10 rounded-full">
            <img
              alt="Tailwind CSS Navbar component"
              src="https://img.daisyui.com/images/stock/photo-1534528741775-53994a69daeb.webp"
            />
          </div>
        </div>
        <ul
          tabindex="-1"
          class="menu menu-sm dropdown-content bg-base-100 rounded-box z-1 mt-3 w-52 p-2 shadow"
        >
          <li>
            <a href="#" class="justify-between">
              Profile
              <span class="badge">New</span>
            </a>
          </li>
          <li><a href="#">Settings</a></li>
          <li><a href="#">Logout</a></li>
        </ul>
      </div>
    </div>
  </div>
  <main class="flex-1 container mx-auto">
    <div class="my-5 flex justify-between items-center">
      <h1 class="text-2xl font-bold">
        Dictionary {#if isLoading}<span class="loading loading-ring loading-xl"
          ></span>{/if}
      </h1>
      {#if terms.length > 0}
        <span class="badge badge-secondary badge-outline">
          Found {terms.length} results
        </span>
      {/if}
    </div>

    {#if terms.length > 0}
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {#each terms as item, idx (item.id)}
          <div class="card bg-base-100 shadow-xl border border-base-300">
            <div class="card-body">
              <div class="flex justify-between items-start">
                <h2 class="card-title text-2xl text-secondary">
                  {item.word}
                </h2>
                <div class="badge badge-neutral">No: {idx + 1}</div>
              </div>

              <div class="divider my-1"></div>

              <div class="space-y-3 mt-2">
                {#each item.meanings as meaning (meaning.id)}
                  <div
                    class="p-3 bg-base-200 rounded-lg flex gap-3 items-start"
                  >
                    <p class="text-base-content/80">
                      {meaning.definition}
                    </p>
                  </div>
                {/each}
              </div>
            </div>
          </div>
        {/each}
      </div>
    {:else}
      <div
        class="hero bg-base-100 rounded-box p-10 border border-dashed border-base-300"
      >
        <div class="hero-content text-center">
          <div class="max-w-md">
            <h2 class="text-xl font-bold text-base-content/50">
              No matching words found
            </h2>
            <p class="py-2 text-sm text-base-content/40">
              Try searching for something else or clearing your input.
            </p>
            <button
              class="btn btn-sm btn-outline mt-2"
              onclick={() => {
                searchQuery = "";
                handleFetchPage();
              }}>Clear Search</button
            >
          </div>
        </div>
      </div>
    {/if}

    {#if hasNextPage}
      <div class="flex justify-center items-center w-full mb-12">
        <button
          class="btn btn-primary"
          onclick={() => handleFetchPage(true)}
          disabled={isLoading}
          >{#if !isLoading}
            Load More
          {:else}
            <span class="loading loading-spinner"></span>
            Loading...
          {/if}
        </button>
      </div>
    {/if}
  </main>
  <div class="flex bg-neutral text-neutral-content">
    <footer class="mx-auto container footer sm:footer-horizontal py-10">
      <aside>
        <svg
          width="50"
          height="50"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
          fill-rule="evenodd"
          clip-rule="evenodd"
          class="fill-current"
        >
          <path
            d="M22.672 15.226l-2.432.811.841 2.515c.33 1.019-.209 2.127-1.23 2.456-1.15.325-2.148-.321-2.463-1.226l-.84-2.518-5.013 1.677.84 2.517c.391 1.203-.434 2.542-1.831 2.542-.88 0-1.601-.564-1.86-1.314l-.842-2.516-2.431.809c-1.135.328-2.145-.317-2.463-1.229-.329-1.018.211-2.127 1.231-2.456l2.432-.809-1.621-4.823-2.432.808c-1.355.384-2.558-.59-2.558-1.839 0-.817.509-1.582 1.327-1.846l2.433-.809-.842-2.515c-.33-1.02.211-2.129 1.232-2.458 1.02-.329 2.13.209 2.461 1.229l.842 2.515 5.011-1.677-.839-2.517c-.403-1.238.484-2.553 1.843-2.553.819 0 1.585.509 1.85 1.326l.841 2.517 2.431-.81c1.02-.33 2.131.211 2.461 1.229.332 1.018-.21 2.126-1.23 2.456l-2.433.809 1.622 4.823 2.433-.809c1.242-.401 2.557.484 2.557 1.838 0 .819-.51 1.583-1.328 1.847m-8.992-6.428l-5.01 1.675 1.619 4.828 5.011-1.674-1.62-4.829z"
          ></path>
        </svg>
        <p>
          ACME Industries Ltd.
          <br />
          Providing reliable tech since 1992
        </p>
      </aside>
      <nav>
        <h6 class="footer-title">Social</h6>
        <div class="grid grid-flow-col gap-4">
          <a>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              class="fill-current"
            >
              <path
                d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"
              ></path>
            </svg>
          </a>
          <a>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              class="fill-current"
            >
              <path
                d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z"
              ></path>
            </svg>
          </a>
          <a>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              class="fill-current"
            >
              <path
                d="M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v3.385z"
              ></path>
            </svg>
          </a>
        </div>
      </nav>
    </footer>
  </div>
</div>
