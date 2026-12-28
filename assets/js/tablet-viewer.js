// 3D stone tablet on generation_names.html. It loads by itself when it comes near
// the screen; until then its picture shows, with the loading progress on top.
// The viewer is Google model-viewer, wrapped as a plain script (assets/js).
(function () {
  const box = document.getElementById("tabletModel");
  if (!box) return;
  const stage = box.querySelector(".gn-stage");
  const picture = stage.querySelector("img");
  const progress = stage.querySelector(".gn-progress");
  const bar = progress.querySelector("progress");
  const percent = progress.querySelector("output");

  // Share of the progress bar: model 75%, viewer script 15%, first drawing 10%
  const done = { model: 0, script: 0 };
  const show = function (value) {
    const n = Math.round(value);
    bar.value = n;
    percent.textContent = n + "%";
  };
  const update = () => show(done.model * 75 + done.script * 15);

  const addScript = function (src) {
    return new Promise(function (resolve, reject) {
      const script = document.createElement("script");
      script.src = src;
      script.onload = resolve;
      script.onerror = () => reject(new Error("Could not load " + src));
      document.head.appendChild(script);
    });
  };

  // Returns the model as a Blob, reporting progress on the way
  const getModel = async function () {
    if (location.protocol === "file:") {
      // Pages opened straight from a folder may not read other files, so a copy of
      // the model is kept as a script. Rebuild it whenever tablet.glb changes.
      await addScript(box.dataset.model + ".js");
      const bytes = Uint8Array.from(atob(window.TABLET_GLB), (c) => c.charCodeAt(0));
      delete window.TABLET_GLB;
      return new Blob([bytes], { type: "model/gltf-binary" });
    }
    const response = await fetch(box.dataset.model);
    if (!response.ok) throw new Error("Model: HTTP " + response.status);
    if (!response.body) return response.blob();
    const total = Number(box.dataset.bytes);
    const reader = response.body.getReader();
    const parts = [];
    let received = 0;
    for (;;) {
      const chunk = await reader.read();
      if (chunk.done) break;
      parts.push(chunk.value);
      received += chunk.value.length;
      done.model = Math.min(received / total, 1);
      update();
    }
    return new Blob(parts, { type: "model/gltf-binary" });
  };

  const showViewer = function (blob) {
    return new Promise(function (resolve, reject) {
      const url = URL.createObjectURL(blob);
      const viewer = document.createElement("model-viewer");
      const settings = {
        src: url,
        alt: picture.alt,
        loading: "eager",
        "camera-controls": "",
        "touch-action": "pan-y",
        "camera-orbit": "-20deg 86deg 102%",
        "min-camera-orbit": "auto 77deg 15%",
        "max-camera-orbit": "auto 93deg 130%",
        "interaction-prompt": "none",
        "interpolation-decay": "120",
      };
      Object.keys(settings).forEach((name) => viewer.setAttribute(name, settings[name]));
      viewer.addEventListener("load", function () {
        URL.revokeObjectURL(url);
        resolve();
      });
      viewer.addEventListener("error", function () {
        URL.revokeObjectURL(url);
        viewer.remove();
        reject(new Error("The model could not be shown"));
      });
      // Replaces the viewer's invisible centre mark, which would block sideways swipes
      const mark = document.createElement("span");
      mark.slot = "pan-target";
      viewer.appendChild(mark);
      stage.appendChild(viewer);
    });
  };

  const start = async function () {
    progress.hidden = false;
    try {
      const script = addScript(box.dataset.script).then(function () {
        done.script = 1;
        update();
      });
      const model = getModel().then(function (blob) {
        done.model = 1;
        update();
        return blob;
      });
      const [blob] = await Promise.all([model, script]);
      await showViewer(blob);
      show(100);
      box.classList.add("is-3d");
      picture.setAttribute("aria-hidden", "true");
    } catch (error) {
      console.error(error);
      box.classList.add("is-failed");
    }
    progress.hidden = true;
  };

  // The mouse wheel scrolls the page as usual until the tablet has been clicked
  let active = false;
  stage.addEventListener("pointerdown", () => (active = true));
  stage.addEventListener("pointerleave", () => (active = false));
  stage.addEventListener("wheel", function (event) {
    const pinch = event.ctrlKey; // two fingers on a trackpad
    if (!active && !pinch) event.stopPropagation();
  }, { capture: true, passive: true });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(function (entries) {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      start();
    }, { rootMargin: "400px" });
    observer.observe(box);
  } else {
    start();
  }
})();
