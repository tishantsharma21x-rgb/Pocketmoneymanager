// Bridge between the Android shell and the app: hardware back button.
(function () {
  var cap = window.Capacitor;
  if (!cap || !cap.isNativePlatform || !cap.isNativePlatform()) return;
  var plugins = cap.Plugins || {};
  var App = plugins.App;
  if (!App) return;
  window.__nativeExit = function () { App.exitApp(); };
  App.addListener("backButton", function () {
    window.dispatchEvent(new CustomEvent("app-back"));
  });
})();
