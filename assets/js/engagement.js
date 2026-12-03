"use strict";

(function () {
  var API_BASE = "https://api.countapi.xyz";

  function getLocalCounterStorageKey(namespace, key) {
    return "counter:local:" + namespace + ":" + key;
  }

  function getLocalCounter(namespace, key) {
    var raw = localStorage.getItem(getLocalCounterStorageKey(namespace, key));
    var parsed = Number(raw);
    if (Number.isFinite(parsed) && parsed >= 0) {
      return parsed;
    }
    return 0;
  }

  function setLocalCounter(namespace, key, value) {
    localStorage.setItem(getLocalCounterStorageKey(namespace, key), String(value));
  }

  function toCountString(value) {
    return Number(value || 0).toLocaleString();
  }

  function buildCounterUrl(action, namespace, key) {
    return (
      API_BASE +
      "/" +
      action +
      "/" +
      encodeURIComponent(namespace) +
      "/" +
      encodeURIComponent(key)
    );
  }

  async function fetchCounterValue(action, namespace, key) {
    var response = await fetch(buildCounterUrl(action, namespace, key), {
      cache: "no-store",
    });
    if (!response.ok) {
      throw new Error("Counter request failed");
    }
    var payload = await response.json();
    if (typeof payload.value === "number") {
      return payload.value;
    }
    return 0;
  }

  async function getCounter(namespace, key) {
    try {
      return await fetchCounterValue("get", namespace, key);
    } catch (_error) {
      return getLocalCounter(namespace, key);
    }
  }

  async function hitCounter(namespace, key) {
    try {
      return await fetchCounterValue("hit", namespace, key);
    } catch (_error) {
      var nextValue = getLocalCounter(namespace, key) + 1;
      setLocalCounter(namespace, key, nextValue);
      return nextValue;
    }
  }

  function setCounterText(container, value) {
    var target = container.querySelector(".counter-value");
    if (!target) {
      return;
    }
    target.textContent = toCountString(value);
  }

  async function initSiteViews() {
    var counter = document.getElementById("site-view-counter");
    if (!counter) {
      return;
    }

    var namespace = counter.dataset.counterNamespace;
    var key = counter.dataset.counterKey;
    if (!namespace || !key) {
      return;
    }

    var sessionKey =
      "counter:site-viewed:" + namespace + ":" + key + ":" + window.location.pathname;
    var alreadyCounted = sessionStorage.getItem(sessionKey) === "1";

    var count = alreadyCounted
      ? await getCounter(namespace, key)
      : await hitCounter(namespace, key);

    if (!alreadyCounted) {
      sessionStorage.setItem(sessionKey, "1");
    }

    setCounterText(counter, count);
  }

  async function initPostReads() {
    var counter = document.getElementById("post-read-counter");
    if (!counter) {
      return;
    }

    var namespace = counter.dataset.counterNamespace;
    var key = counter.dataset.counterKey;
    if (!namespace || !key) {
      return;
    }

    var sessionKey = "counter:post-read:" + namespace + ":" + key;
    var alreadyCounted = sessionStorage.getItem(sessionKey) === "1";

    var count = alreadyCounted
      ? await getCounter(namespace, key)
      : await hitCounter(namespace, key);

    if (!alreadyCounted) {
      sessionStorage.setItem(sessionKey, "1");
    }

    setCounterText(counter, count);
  }

  function setVoteUiState(container, selectedVote) {
    var note = container.querySelector("[data-vote-note]");
    var buttons = container.querySelectorAll(".vote-button");

    buttons.forEach(function (button) {
      var isSelected = button.dataset.voteType === selectedVote;
      button.disabled = Boolean(selectedVote);
      button.classList.toggle("is-selected", isSelected);
    });

    if (!note) {
      return;
    }

    if (selectedVote) {
      note.textContent = "Thanks for your feedback.";
    } else {
      note.textContent = "You can vote once from this browser.";
    }
  }

  async function loadVoteCounts(container, namespace, prefix) {
    var likeEl = container.querySelector('[data-vote-count="like"]');
    var likeKey = prefix + "-likes";

    var likes = await getCounter(namespace, likeKey);

    if (likeEl) {
      likeEl.textContent = toCountString(likes);
    }
  }

  async function initPostFeedback() {
    var container = document.getElementById("post-feedback");
    if (!container) {
      return;
    }

    var namespace = container.dataset.counterNamespace;
    var prefix = container.dataset.counterPrefix;
    if (!namespace || !prefix) {
      return;
    }

    await loadVoteCounts(container, namespace, prefix);

    var storageKey = "counter:vote:" + namespace + ":" + prefix;
    var existingVote = localStorage.getItem(storageKey);
    setVoteUiState(container, existingVote);

    if (existingVote) {
      return;
    }

    var buttons = container.querySelectorAll(".vote-button");
    buttons.forEach(function (button) {
      button.addEventListener("click", async function () {
        var voteType = button.dataset.voteType;
        if (!voteType || localStorage.getItem(storageKey)) {
          return;
        }

        button.disabled = true;
        try {
          await hitCounter(namespace, prefix + "-" + voteType + "s");
          localStorage.setItem(storageKey, voteType);
          await loadVoteCounts(container, namespace, prefix);
          setVoteUiState(container, voteType);
        } catch (_error) {
          localStorage.removeItem(storageKey);
          setVoteUiState(container, "");
        }
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initSiteViews();
    initPostReads();
    initPostFeedback();
  });
})();
