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
  // Path only: query strings and hashes never reach Google. gtag ignores
  // page_location passed to config and sends the raw URL with the automatic
  // page view, so turn that off, set the clean values for every hit, and
  // send the page view ourselves with them (same fix as RabbitMiles).
  var pageLocation = location.origin + location.pathname;
  var pageReferrer = document.referrer ? document.referrer.split(/[?#]/)[0] : "";
  gtag("set", { page_location: pageLocation, page_referrer: pageReferrer });
  gtag("config", GA_ID, {
    send_page_view: false,
    page_location: pageLocation,
    page_referrer: pageReferrer,
    allow_google_signals: false,
    allow_ad_personalization_signals: false
  });
  gtag("event", "page_view", { page_location: pageLocation, page_referrer: pageReferrer });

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
      link_url: a.href.split(/[?#]/)[0]
    });
  });
})();
