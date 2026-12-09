// busgood.com analytics: Google Analytics 4, plus App Store campaign links.
// Loaded on every page after the gtag.js tag. tools/check-analytics.sh fails
// if any page is missing either script.
(function () {
  var GA_ID = "G-659XSZEYFX";
  // App Store Connect provider ID (App Analytics > Campaigns). Set, so
  // campaign links are on; set to "" to leave App Store links alone.
  var APP_STORE_PROVIDER = "1422283";

  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag("js", new Date());
  // Standard GA page views: Google receives the full page address, query
  // string included. Stripping it isn't possible: Google's tag sends its first
  // page view from the address bar even with send_page_view off and a clean
  // page_location, and No L and Triple Digits keep league, team and game in
  // their URLs. The privacy pages say so (issue #15).
  gtag("config", GA_ID, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false
  });

  // Which app a page or link belongs to: data-app on the link or a parent,
  // otherwise the /app/<slug>/ in the page's path.
  function appFor(el) {
    var tagged = el.closest("[data-app]");
    if (tagged) return tagged.getAttribute("data-app");
    var m = location.pathname.match(/^\/app\/([^/]+)\//);
    return m ? m[1] : "";
  }

  function buttonFor(a) {
    if (a.hasAttribute("data-button")) return a.getAttribute("data-button");
    var h = a.href;
    if (/apps\.apple\.com/.test(h)) return "app_store";
    if (/testflight\.apple\.com/.test(h)) return "testflight";
    if (/\/app\/[^/]+\/marketing\/?$/.test(h)) return "website";
    return "";
  }

  // Campaign token so App Store Connect can count installs from this site.
  // Named for the page the tap came from (busgood-home, busgood-<slug>), not
  // the app: App Store Connect already reports campaigns per app, so this
  // tells the home page apart from each app's own pages.
  var ct = ("busgood-" + (location.pathname.match(/^\/app\/([^/]+)\//) || [, "home"])[1]).slice(0, 40);
  if (APP_STORE_PROVIDER) {
    document.querySelectorAll('a[href*="apps.apple.com"]').forEach(function (a) {
      var u = new URL(a.href);
      if (!u.searchParams.has("pt")) {
        u.searchParams.set("pt", APP_STORE_PROVIDER);
        u.searchParams.set("ct", ct);
        u.searchParams.set("mt", "8");
        a.href = u.toString();
      }
    });
  }

  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a) return;
    var button = buttonFor(a);
    if (!button) return;
    gtag("event", "app_click", {
      app_name: appFor(a),
      button: button,
      link_url: a.href
    });
  });
})();
