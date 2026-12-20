"use strict";
(async function () {
  const button = document.getElementById("apk-download");
  const status = document.getElementById("release-status");
  try {
    const response = await fetch("./release.json", { cache: "no-cache" });
    if (!response.ok) throw new Error("Catalogue non disponible");
    const release = await response.json();
    if (release.schemaVersion !== 1 || typeof release.versionName !== "string" ||
        !/^[0-9]+(?:\.[0-9]+){1,3}$/.test(release.versionName)) return;
    document.getElementById("release-version").textContent = "Version " + release.versionName;
    if (release.published !== true) return;
    if (!Number.isSafeInteger(release.versionCode) || release.versionCode < 1 ||
        typeof release.apkUrl !== "string" || !/^[a-f0-9]{64}$/i.test(release.sha256 || "")) {
      throw new Error("Publication incomplète");
    }
    const url = new URL(release.apkUrl, location.href);
    const isGitHubRelease = url.hostname === "github.com" && /^\/[^/]+\/[^/]+\/releases\/download\//.test(url.pathname);
    if (url.protocol !== "https:" || !isGitHubRelease || !url.pathname.toLowerCase().endsWith(".apk") ||
        url.username || url.password) throw new Error("Lien de téléchargement non valide");
    button.href = url.href;
    button.classList.remove("disabled");
    button.removeAttribute("aria-disabled");
    button.textContent = "Télécharger l’APK";
    status.textContent = "APK Android signé, prêt à télécharger.";
    const size = Number.isSafeInteger(release.sizeBytes) && release.sizeBytes > 0
      ? " · " + (release.sizeBytes / 1048576).toLocaleString("fr-FR", { maximumFractionDigits: 1 }) + " Mo" : "";
    document.getElementById("release-meta").textContent = "Android · APK" + size;
    document.getElementById("checksum").textContent = release.sha256;
    document.getElementById("checksum-details").hidden = false;
  } catch (error) {
    // A locally opened preview must not invent a download or show a false success.
    if (location.protocol !== "file:") status.textContent = "Le téléchargement n’est pas encore accessible. Réessayez plus tard.";
  }
})();
