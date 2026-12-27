// Works out what a browser reveals about a device without asking permission.
async function detectDevice() {
  const ua = navigator.userAgent, hints = navigator.userAgentData;
  let high = {};
  try { high = await hints?.getHighEntropyValues(["model", "platformVersion"]) || {}; } catch {}
  const has = re => re.test(ua);
  const ipad = has(/iPad/) || (has(/Macintosh/) && navigator.maxTouchPoints > 1);
  const os = ipad ? "iPadOS" : has(/iPhone|iPod/) ? "iOS" : has(/Android/) ? "Android"
    : has(/Windows/) ? "Windows" : has(/CrOS/) ? "ChromeOS" : has(/Macintosh/) ? "macOS" : has(/Linux/) ? "Linux" : "Other";
  let model = { iPadOS: "iPad", iOS: "iPhone", Windows: "Windows computer", macOS: "Mac", ChromeOS: "Chromebook", Linux: "Linux computer" }[os] || "Unknown device";
  let version = "";
  if (os === "Android") {
    const m = ua.match(/Android ([\d.]+)(?:; ([^;)]+))?/) || [];
    const old = (m[2] || "").replace(/ Build\/.*/, "").trim();
    model = high.model || (/^(K|Mobile|Tablet|wv|[a-z]{2}-[a-z]{2})?$/i.test(old) ? "" : old);
    if (/^SM-/i.test(model)) model = "Samsung " + model;
    if (/^(M?\d{4,}|2\d{3}[\dA-Z]+)$/.test(model)) model = "Android " + model;
    model ||= "Android phone";
    version = (high.platformVersion || (m[2] === "K" ? "" : m[1]) || "").split(".")[0];
  }
  const browser = has(/FBAN|FBAV/) ? "Facebook" : has(/Instagram/) ? "Instagram" : has(/EdgA?|EdgiOS/) ? "Edge"
    : has(/OPR\/|Opera|OPT\//) ? "Opera" : has(/SamsungBrowser/) ? "Samsung Internet" : has(/Firefox|FxiOS/) ? "Firefox"
    : has(/Chrome|CriOS/) ? "Chrome" : has(/Safari/) ? "Safari" : "Other";
  const clean = s => s.replace(/[^\w .()+\/-]/g, "").slice(0, 40);
  return { model: clean(model), os: clean(version ? os + " " + version : os), browser };
}
