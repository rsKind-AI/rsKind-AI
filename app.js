(function () {
  "use strict";

  var LINKEDIN_URL = "https://www.linkedin.com/company/rskind/";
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

  function initHomeArchitectureCard() {
    var targets = document.querySelectorAll("[data-capability]");
    var detailTitle = document.getElementById("flow-detail-title");
    var detailText = document.getElementById("flow-detail-text");
    var routeLabel = document.getElementById("home-window-route");

    if (!targets.length || !detailTitle || !detailText) return;

    var capabilities = {
      agentic: {
        route: "rsKind :: /services#agentic-ai",
        title: "Agentic AI & Intelligent Software",
        text: "We design intelligent software and AI-powered solutions that combine automation and emerging AI capabilities to solve real-world problems."
      },
      opensource: {
        route: "rsKind :: /services#open-source",
        title: "Open-Source Ecosystem",
        text: "We develop and contribute to open-source software, developer tooling, and reusable infrastructure that empower engineers worldwide."
      },
      freelancing: {
        route: "rsKind :: /services#freelancing",
        title: "Freelancing & Engineering Services",
        text: "We partner with businesses and individuals to deliver dependable, technology-driven software solutions from concept to production."
      },
      automation: {
        route: "rsKind :: /about",
        title: "Automation & Software Engineering",
        text: "Our engineering combines reliable software architecture, workflow automation, and modern AI capabilities for measurable impact."
      }
    };

    targets.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var key = btn.getAttribute("data-capability");
        var info = capabilities[key];
        if (!info) return;

        targets.forEach(function (el) {
          el.classList.remove("is-active");
          el.setAttribute("aria-pressed", "false");
        });

        btn.classList.add("is-active");
        btn.setAttribute("aria-pressed", "true");
        detailTitle.textContent = info.title;
        detailText.textContent = info.text;
        if (routeLabel) {
          routeLabel.textContent = info.route;
        }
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
    var form = document.getElementById("linkedin-contact-form");
    if (!form) return;

    var nameInput = document.getElementById("contact-name");
    var orgInput = document.getElementById("contact-org");
    var topicInput = document.getElementById("contact-topic");
    var messageInput = document.getElementById("contact-message");
    var statusBox = document.getElementById("contact-status");

    function showStatus(msg, type) {
      if (!statusBox) return;
      statusBox.textContent = msg;
      statusBox.className = "form-status is-visible " + (type === "error" ? "is-error" : "is-success");
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var name = nameInput ? nameInput.value.trim() : "";
      var org = orgInput ? orgInput.value.trim() : "";
      var topic = topicInput ? topicInput.value.trim() : "General Inquiry";
      var message = messageInput ? messageInput.value.trim() : "";

      if (!message) {
        showStatus("Please write a brief message (or click 'Open LinkedIn Directly' below).", "error");
        if (messageInput) messageInput.focus();
        return;
      }

      var lines = [];
      lines.push("Topic: " + topic);
      if (name) lines.push("From: " + name + (org ? " (" + org + ")" : ""));
      else if (org) lines.push("Organization: " + org);
      lines.push("");
      lines.push(message);

      var composed = lines.join("\n");

      copyText(composed).then(function (copied) {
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

  document.addEventListener("DOMContentLoaded", function () {
    initRouting();
    initNavbar();
    initHomeArchitectureCard();
    initServiceTabs();
    initContactPage();
  });
})();
