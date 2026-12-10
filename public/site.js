function filenameFromUrl(downloadUrl) {
  if (!downloadUrl) return "";
  return String(downloadUrl).split("/").pop() || "";
}

function formatSizeMb(size) {
  if (typeof size !== "number" || size <= 0) return "";
  return `${(size / (1024 * 1024)).toFixed(1).replace(".", ",")} MB`;
}

function fillVerifyDl(dlEl, downloadUrl, size, sha256) {
  if (!dlEl) return false;
  dlEl.replaceChildren();
  const file = filenameFromUrl(downloadUrl);
  const mb = formatSizeMb(size);
  const hash = typeof sha256 === "string" ? sha256.trim() : "";

  if (!file && !mb && !hash) return false;

  if (file) {
    const dt = document.createElement("dt");
    dt.textContent = "Arquivo";
    const dd = document.createElement("dd");
    dd.textContent = file;
    dlEl.append(dt, dd);
  }
  if (mb) {
    const dt = document.createElement("dt");
    dt.textContent = "Tamanho";
    const dd = document.createElement("dd");
    dd.textContent = mb;
    dlEl.append(dt, dd);
  }
  if (hash) {
    const dt = document.createElement("dt");
    dt.textContent = "SHA-256";
    const dd = document.createElement("dd");
    dd.className = "verify__hash";
    dd.textContent = hash;
    dlEl.append(dt, dd);
  }
  return true;
}

function wireStableDownload(data) {
  const versionEl = document.getElementById("version");
  const notesEl = document.getElementById("notes");
  const downloadWinEl = document.getElementById("download-win");
  const releasesEl = document.getElementById("releases");
  const verify = document.getElementById("stable-verify");
  const verifyBody = document.getElementById("stable-verify-body");

  const rawVer = String(data.version || "—").replace(/^v/i, "");
  versionEl.textContent = `v${rawVer}`;

  if (data.notes) {
    notesEl.textContent = data.notes;
    notesEl.hidden = false;
  } else {
    notesEl.textContent = "";
    notesEl.hidden = true;
  }

  const page = data.page || data.url;
  const download = data.download;

  if (download) {
    downloadWinEl.href = download;
    downloadWinEl.textContent = `Baixar v${rawVer} (Windows)`;
    downloadWinEl.hidden = false;
    downloadWinEl.setAttribute("download", "");
  } else if (page) {
    downloadWinEl.href = page;
    downloadWinEl.textContent = "Obter instalador (GitHub Releases)";
    downloadWinEl.hidden = false;
    downloadWinEl.removeAttribute("download");
  }

  if (page) {
    releasesEl.href = page;
    releasesEl.hidden = false;
  }

  if (verify && fillVerifyDl(verifyBody, download, data.size, data.sha256)) {
    verify.hidden = false;
  }
}

function wireBetaDownload(beta) {
  const card = document.getElementById("beta-download-card");
  if (!card || !beta || !beta.version) return;

  const rawVer = String(beta.version).replace(/^v/i, "");
  const verEl = document.getElementById("beta-version");
  if (verEl) verEl.textContent = `v${rawVer}`;

  const notesEl = document.getElementById("beta-notes");
  if (notesEl) {
    if (beta.notes) {
      notesEl.textContent = beta.notes;
      notesEl.hidden = false;
    } else {
      notesEl.textContent = "";
      notesEl.hidden = true;
    }
  }

  const page = beta.page || beta.url;
  const winDownload = beta.download;
  const winBtn = document.getElementById("beta-download-win");
  if (winBtn && winDownload) {
    winBtn.href = winDownload;
    winBtn.textContent = `Windows v${rawVer} (.exe)`;
    winBtn.hidden = false;
  }

  const linux = beta.linux;
  const linuxBtn = document.getElementById("beta-download-linux");
  if (linuxBtn && linux && linux.download) {
    linuxBtn.href = linux.download;
    linuxBtn.textContent = `Linux v${rawVer} (.tar.gz)`;
    linuxBtn.hidden = false;
  }

  const releasesEl = document.getElementById("beta-releases");
  if (releasesEl && page) {
    releasesEl.href = page;
    releasesEl.hidden = false;
  }

  const verifyWin = document.getElementById("beta-verify-win");
  const verifyWinBody = document.getElementById("beta-verify-win-body");
  if (verifyWin && fillVerifyDl(verifyWinBody, winDownload, beta.size, beta.sha256)) {
    verifyWin.hidden = false;
  }

  const verifyLinux = document.getElementById("beta-verify-linux");
  const verifyLinuxBody = document.getElementById("beta-verify-linux-body");
  if (verifyLinux && linux && fillVerifyDl(verifyLinuxBody, linux.download, linux.size, linux.sha256)) {
    verifyLinux.hidden = false;
  }

  card.hidden = false;
}

async function loadManifest() {
  const versionEl = document.getElementById("version");
  const notesEl = document.getElementById("notes");

  try {
    const res = await fetch("/latest.json", { cache: "no-store" });
    if (!res.ok) throw new Error(String(res.status));
    const data = await res.json();
    wireStableDownload(data);
    wireBetaDownload(data.beta);
  } catch {
    versionEl.textContent = "Indisponível";
    notesEl.textContent =
      "Não foi possível ler latest.json. Use o link de releases no GitHub.";
    notesEl.hidden = false;
  }
}

loadManifest();