
(function () {
  "use strict";

  var wallpapers = [
    "./wallpapers/wallpaper-01.jpg",
    "./wallpapers/wallpaper-02.jpg",
    "./wallpapers/wallpaper-03.jpg"
  ];

  var storageKey = "cleanos.wallpaper.index";
  var rotationInterval = 60000;

  var currentIndex = -1;
  var activeLayer = 0;
  var timer = null;
  var lastChange = 0;
  var busy = false;
  var initialized = false;
  var layers = [];

  try {
    var saved = localStorage.getItem(storageKey);

    if (saved !== null) {
      var parsed = parseInt(saved, 10);

      if (parsed >= 0 && parsed < wallpapers.length) {
        currentIndex = parsed;
      }
    }
  } catch (error) {
    console.warn("Wallpaper storage unavailable.");
  }

  function createLayers() {
    for (var i = 0; i < 2; i++) {
      var layer = document.createElement("div");

      layer.className = "wallpaper-layer";
      layer.setAttribute("aria-hidden", "true");

      document.body.insertBefore(
        layer,
        document.body.firstChild
      );

      layers.push(layer);
    }

    var veil = document.createElement("div");

    veil.className = "wallpaper-veil";
    veil.setAttribute("aria-hidden", "true");

    document.body.insertBefore(
      veil,
      document.body.firstChild
    );
  }

  function showWallpaper(index) {
    if (busy) return;

    busy = true;

    var image = new Image();

    image.onload = function () {
      var nextLayer = initialized
        ? 1 - activeLayer
        : activeLayer;

      var incoming = layers[nextLayer];
      var outgoing = layers[activeLayer];

      incoming.style.backgroundImage =
        'url("' + wallpapers[index] + '")';

      if (initialized) {
        incoming.style.zIndex = "-2";
        outgoing.style.zIndex = "-3";

        // Ensure the new image is rendered.
        incoming.offsetWidth;

        incoming.classList.add("active");

        setTimeout(function () {
          outgoing.classList.remove("active");
          busy = false;
        }, 1250);
      } else {
        incoming.classList.add("active");
        document.body.classList.add(
          "dynamic-wallpaper"
        );

        initialized = true;
        busy = false;
      }

      activeLayer = nextLayer;
      currentIndex = index;
      lastChange = Date.now();

      try {
        localStorage.setItem(
          storageKey,
          String(index)
        );
      } catch (error) {
        console.warn(error);
      }

      console.log(
        "CleanOS Wallpaper " + (index + 1)
      );
    };

    image.onerror = function () {
      busy = false;

      console.error(
        "Wallpaper failed: " + wallpapers[index]
      );
    };

    image.src = wallpapers[index];
  }

  function nextWallpaper() {
    showWallpaper(
      (currentIndex + 1) % wallpapers.length
    );
  }

  function previousWallpaper() {
    showWallpaper(
      (currentIndex + wallpapers.length - 1)
      % wallpapers.length
    );
  }

  function stopRotation() {
    if (timer !== null) {
      clearInterval(timer);
      timer = null;
    }
  }

  function startRotation() {
    stopRotation();

    if (!document.hidden) {
      timer = setInterval(
        nextWallpaper,
        rotationInterval
      );
    }
  }

  function handleReopen() {
    if (document.hidden) return;

    if (Date.now() - lastChange > 2000) {
      nextWallpaper();
    }

    startRotation();
  }

  function initialize() {
    createLayers();

    // Preserve dynamic wallpapers if the existing
    // launcher updates the body's theme classes.
    var observer = new MutationObserver(function () {
      if (
        initialized &&
        !document.body.classList.contains(
          "dynamic-wallpaper"
        )
      ) {
        document.body.classList.add(
          "dynamic-wallpaper"
        );
      }
    });

    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ["class"]
    });

    nextWallpaper();
    startRotation();
  }

  document.addEventListener(
    "visibilitychange",
    function () {
      if (document.hidden) {
        stopRotation();
      } else {
        handleReopen();
      }
    }
  );

  document.addEventListener(
    "webOSRelaunch",
    handleReopen
  );

  window.CleanOSWallpapers = {
    next: nextWallpaper,
    previous: previousWallpaper,
    select: showWallpaper
  };

  initialize();
})();
