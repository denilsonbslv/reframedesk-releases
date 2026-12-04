function formatFileMeta(downloadUrl, size, sha256) {
  const parts = [];
  if (downloadUrl) {
    const filename = String(downloadUrl).split("/").pop();
    if (filename) parts.push(filename);
  }
  if (typeof size === "number" && size > 0) {
    const mb = (size / (1024 * 1024)).toFixed(1).replace(".", ",");
    parts.push(`${mb} MB`);
  }
  if (typeof sha256 === "string" && sha256.trim()) {
    parts.push(`SHA-256: ${sha256.trim()}`);
  }
  return parts.join(" · ");
}

function wireStableDownload(data) {
  const versionEl = document.getElementById("version");
  const notesEl = document.getElementById("notes");
  const downloadWinEl = document.getElementById("download-win");
  const releasesEl = document.getElementById("releases");
  const metaEl = document.getElementById("file-meta");

  const rawVer = String(data.version || "—").replace(/^v/i, "");
  versionEl.textContent = `v${rawVer}`;

  if (data.notes) {
    notesEl.textContent = data.notes;
  } else {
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

  if (metaEl && (data.size || data.sha256)) {
    const text = formatFileMeta(download, data.size, data.sha256);
    if (text) {
      metaEl.textContent = text;
      metaEl.hidden = false;
    }
  }
}

function wireBetaDownload(beta) {
  const card = document.getElementById("beta-download-card");
  if (!beta || !beta.version) return;

  const rawVer = String(beta.version).replace(/^v/i, "");
  document.getElementById("beta-version").textContent = `v${rawVer}`;

  const notesEl = document.getElementById("beta-notes");
  if (beta.notes) {
    notesEl.textContent = beta.notes;
  } else {
    notesEl.hidden = true;
  }

  const page = beta.page || beta.url;
  const winDownload = beta.download;
  const winBtn = document.getElementById("beta-download-win");
  if (winDownload) {
    winBtn.href = winDownload;
    winBtn.textContent = `Windows v${rawVer} (.exe)`;
    winBtn.hidden = false;
  }

  const linux = beta.linux;
  const linuxBtn = document.getElementById("beta-download-linux");
  const linuxMeta = document.getElementById("beta-meta-linux");
  if (linux && linux.download) {
    linuxBtn.href = linux.download;
    linuxBtn.textContent = `Linux v${rawVer} (.tar.gz)`;
    linuxBtn.hidden = false;
    const linuxText = formatFileMeta(linux.download, linux.size, linux.sha256);
    if (linuxText) {
      linuxMeta.textContent = linuxText;
      linuxMeta.hidden = false;
    }
  }

  const releasesEl = document.getElementById("beta-releases");
  if (page) {
    releasesEl.href = page;
    releasesEl.hidden = false;
  }

  const winMeta = document.getElementById("beta-meta-win");
  if (winDownload && (beta.size || beta.sha256)) {
    const text = formatFileMeta(winDownload, beta.size, beta.sha256);
    if (text) {
      winMeta.textContent = text;
      winMeta.hidden = false;
    }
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
  }
}

loadManifest();