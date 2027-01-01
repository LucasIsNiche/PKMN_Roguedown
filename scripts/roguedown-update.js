(() => {
  const buildMeta = document.querySelector('meta[name="roguedown-build"]');
  if (!buildMeta) {
    throw new Error("Roguedown build ID is missing from the page.");
  }

  const currentBuild = buildMeta.content;
  let latestBuild = currentBuild;

  async function checkForUpdate() {
    if (document.hidden) return;

    const response = await fetch(`/?roguedown-update-check=${Date.now()}`, { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`Update check failed with status ${response.status}.`);
    }

    const page = new DOMParser().parseFromString(await response.text(), "text/html");
    const latestMeta = page.querySelector('meta[name="roguedown-build"]');
    if (!latestMeta) {
      throw new Error("The latest client page has no Roguedown build ID.");
    }
    if (latestMeta.content === currentBuild) return;

    latestBuild = latestMeta.content;
    if (document.querySelector(".roguedown-update-overlay")) return;

    const overlay = document.createElement("div");
    overlay.className = "roguedown-update-overlay";
    overlay.innerHTML = `
      <section class="roguedown-update-dialog" role="dialog" aria-modal="true" aria-labelledby="roguedown-update-title">
        <h1 id="roguedown-update-title">Update Now</h1>
        <button class="roguedown-update-button" type="button">Click to Update</button>
      </section>
    `;

    const button = overlay.querySelector("button");
    button.addEventListener("click", () => {
      const updateURL = new URL(window.location.href);
      updateURL.searchParams.set("roguedown-reload", latestBuild);
      window.location.replace(updateURL.href);
    });
    document.body.appendChild(overlay);
    button.focus();
  }

  function checkAndReportErrors() {
    checkForUpdate().catch(error => console.warn("Unable to check for a Roguedown update.", error));
  }

  const currentURL = new URL(window.location.href);
  if (currentURL.searchParams.has("roguedown-reload")) {
    currentURL.searchParams.delete("roguedown-reload");
    window.history.replaceState(window.history.state, "", currentURL.href);
  }

  window.setInterval(checkAndReportErrors, 60_000);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) checkAndReportErrors();
  });
  checkAndReportErrors();
})();
