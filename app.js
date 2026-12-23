(function () {
  "use strict";

  var LINKEDIN_URL = "https://www.linkedin.com/company/rskind/";
  var CONTACT_EMAIL = "rskind.officials@gmail.com";
  var isFileProtocol = window.location.protocol === "file:";

  function initRouting() {
    var base = document.body.getAttribute("data-base") || "./";
    var currentPage = document.body.getAttribute("data-page") || "home";

    document.querySelectorAll("[data-route]").forEach(function (link) {
      var route = link.getAttribute("data-route");
      if (!isFileProtocol) {
        var currentHref = link.getAttribute("href") || "";
        var hashIndex = currentHref.indexOf("#");
        var hash = hashIndex !== -1 ? currentHref.slice(hashIndex) : "";
        if (!route || route === "home") {
          link.setAttribute("href", base + hash);
        } else {
          link.setAttribute("href", base + route + "/" + hash);
        }
      }

      var linkPage = !route || route === "home" ? "home" : route;
      if (link.classList.contains("nav-link") && linkPage === currentPage) {
        link.classList.add("is-active");
        link.setAttribute("aria-current", "page");
      }
    });
  }

  function initNavbar() {
    var toggle = document.getElementById("nav-toggle");
    var links = document.getElementById("nav-links");
    if (!toggle || !links) return;

    toggle.addEventListener("click", function () {
      var expanded = links.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(expanded));
    });

    links.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        links.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  function initServiceTabs() {
    var tabButtons = document.querySelectorAll("[data-service-tab]");
    var tabPanels = document.querySelectorAll("[data-service-panel]");
    if (!tabButtons.length || !tabPanels.length) return;

    tabButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var target = btn.getAttribute("data-service-tab");

        tabButtons.forEach(function (b) {
          var active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-selected", String(active));
        });

        tabPanels.forEach(function (panel) {
          var show = target === "all" || panel.getAttribute("data-service-panel") === target;
          panel.style.display = show ? "" : "none";
        });
      });
    });
  }

  function initCodeTabs() {
    var tabs = document.querySelectorAll("[data-code-tab]");
    var panels = document.querySelectorAll("[data-code-panel]");
    if (!tabs.length || !panels.length) return;

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        var target = tab.getAttribute("data-code-tab");

        tabs.forEach(function (t) {
          var active = t === tab;
          t.classList.toggle("is-active", active);
          t.setAttribute("aria-selected", String(active));
        });

        panels.forEach(function (panel) {
          var show = panel.getAttribute("data-code-panel") === target;
          panel.hidden = !show;
        });
      });
    });
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(function () {
        return false;
      });
    }
    try {
      var textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      var ok = document.execCommand("copy");
      document.body.removeChild(textarea);
      return Promise.resolve(ok);
    } catch (e) {
      return Promise.resolve(false);
    }
  }

  function initContactPage() {
    var form = document.getElementById("mail-contact-form");
    if (!form) return;

    var nameInput = document.getElementById("contact-name");
    var orgInput = document.getElementById("contact-org");
    var topicInput = document.getElementById("contact-topic");
    var messageInput = document.getElementById("contact-message");
    var statusBox = document.getElementById("contact-status");
    var linkedinBtn = document.getElementById("linkedin-fallback-btn");

    function showStatus(msg, type) {
      if (!statusBox) return;
      statusBox.textContent = msg;
      statusBox.className = "form-status is-visible " + (type === "error" ? "is-error" : "is-success");
    }

    function buildPayload() {
      var name = nameInput ? nameInput.value.trim() : "";
      var org = orgInput ? orgInput.value.trim() : "";
      var topic = topicInput ? topicInput.value.trim() : "General Inquiry";
      var message = messageInput ? messageInput.value.trim() : "";

      var lines = [];
      lines.push("Topic: " + topic);
      if (name) lines.push("From: " + name + (org ? " (" + org + ")" : ""));
      else if (org) lines.push("Organization: " + org);
      lines.push("");
      lines.push(message);

      return {
        name: name,
        topic: topic,
        message: message,
        composed: lines.join("\n")
      };
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var payload = buildPayload();

      if (!payload.message) {
        showStatus("Please write a brief message before sending mail.", "error");
        if (messageInput) messageInput.focus();
        return;
      }

      var subject = "[rsKind] " + payload.topic + (payload.name ? " - " + payload.name : "");
      var mailtoUrl =
        "mailto:" +
        CONTACT_EMAIL +
        "?subject=" +
        encodeURIComponent(subject) +
        "&body=" +
        encodeURIComponent(payload.composed);

      copyText(payload.composed).then(function (copied) {
        var note = copied !== false
          ? "Opening your mail app for " + CONTACT_EMAIL + " (message also copied to clipboard)..."
          : "Opening your mail app for " + CONTACT_EMAIL + "...";
        showStatus(note, "success");

        setTimeout(function () {
          window.location.href = mailtoUrl;
        }, 450);
      });
    });

    if (linkedinBtn) {
      linkedinBtn.addEventListener("click", function () {
        var payload = buildPayload();
        if (!payload.message) {
          window.open(LINKEDIN_URL, "_blank", "noopener,noreferrer");
          return;
        }

        copyText(payload.composed).then(function (copied) {
          var note = copied !== false
            ? "Your message has been copied to your clipboard. Moving you to rsKind on LinkedIn..."
            : "Moving you to rsKind on LinkedIn to send your message...";
          showStatus(note, "success");

          setTimeout(function () {
            window.location.assign(LINKEDIN_URL);
          }, 700);
        });
      });
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    initRouting();
    initNavbar();
    initServiceTabs();
    initCodeTabs();
    initContactPage();
  });
})();
