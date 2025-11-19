(function () {
  var root = document.getElementById("neo-auth-root");
  var shell = document.getElementById("neoAuthShell");
  if (!root || !shell) return;

  window.addEventListener("load", function () {
    shell.classList.add("neo-loaded");
  });

  var tabs = root.querySelectorAll(".neo-tab");
  var panels = {
    loginPanel: root.querySelector("#loginPanel"),
    signupPanel: root.querySelector("#signupPanel"),
  };
  var tabIndicator = root.querySelector("#neoTabIndicator");

  function setActivePanel(targetId) {
    Object.keys(panels).forEach(function (id) {
      if (!panels[id]) return;
      if (id === targetId) {
        panels[id].classList.add("active");
      } else {
        panels[id].classList.remove("active");
        panels[id].classList.remove("shake");
      }
    });

    tabs.forEach(function (tab, index) {
      var target = tab.getAttribute("data-target");
      if (target === targetId) {
        tab.classList.add("active");
        if (tabIndicator) {
          tabIndicator.style.transform =
            "translateX(" + (index === 0 ? "0%" : "100%") + ")";
        }
      } else {
        tab.classList.remove("active");
      }
    });
  }

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      var target = tab.getAttribute("data-target");
      if (target) setActivePanel(target);
    });
  });

  root.querySelectorAll("[data-switch-tab]").forEach(function (link) {
    link.addEventListener("click", function (e) {
      e.preventDefault();
      var target = link.getAttribute("data-switch-tab");
      if (target) setActivePanel(target);
    });
  });

  root.querySelectorAll(".neo-toggle-visibility").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var targetId = btn.getAttribute("data-toggle-target");
      if (!targetId) return;
      var input = root.querySelector("#" + targetId);
      if (!input) return;
      var isPassword = input.type === "password";
      input.type = isPassword ? "text" : "password";
      btn.setAttribute("data-visible", isPassword ? "true" : "false");
    });
  });

  function validateEmail(value) {
    if (!value) return "Email is required.";
    var re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!re.test(String(value).toLowerCase())) return "Enter a valid email.";
    return "";
  }

  function showError(inputId, message) {
    var errorEl = root.querySelector('[data-error-for="' + inputId + '"]');
    if (errorEl) errorEl.textContent = message || "";
  }

  function clearAllErrors(form) {
    form.querySelectorAll(".neo-error-text").forEach(function (el) {
      el.textContent = "";
    });
  }

  function handleFormSubmit(form, panelId, extraValidationFn) {
    form.addEventListener("submit", function (e) {
      clearAllErrors(form);
      var hasError = false;

      var emailInput = form.querySelector('input[type="email"]');
      if (emailInput) {
        var msg = validateEmail(emailInput.value.trim());
        if (msg) {
          showError(emailInput.id, msg);
          hasError = true;
        }
      }

      if (typeof extraValidationFn === "function") {
        var extraResult = extraValidationFn(form);
        if (extraResult) hasError = true;
      }

      if (hasError) {
        e.preventDefault();
        var panel = panels[panelId];
        if (panel) {
          panel.classList.remove("shake");
          void panel.offsetWidth; // reflow
          panel.classList.add("shake");
        }
        return;
      }

      var successUrl = "/form-submitted-successfully";
      if (successUrl) {
        e.preventDefault();
        form.submit();
        window.location.href = successUrl;
      }
    });
  }

  var loginForm = root.querySelector("#neoLoginForm");
  var signupForm = root.querySelector("#neoSignupForm");

  if (loginForm) {
    handleFormSubmit(loginForm, "loginPanel", function () { return false; });
  }

  if (signupForm) {
    handleFormSubmit(signupForm, "signupPanel", function (form) {
      var hasError = false;
      var pwd = form.querySelector("#signupPassword");
      var confirm = form.querySelector("#signupConfirmPassword");
      var fullName = form.querySelector("#signupFullName");
      var phone = form.querySelector("#signupPhone");
      var terms = form.querySelector('input[name="terms"]');

      if (fullName && fullName.value.trim().length < 3) {
        showError(fullName.id, "Enter your full name.");
        hasError = true;
      }

      if (phone && phone.value.trim().length < 6) {
        showError(phone.id, "Enter a valid mobile number.");
        hasError = true;
      }

      if (pwd && pwd.value.length < 8) {
        showError(pwd.id, "Use at least 8 characters.");
        hasError = true;
      }

      if (pwd && confirm && pwd.value !== confirm.value) {
        showError(confirm.id, "Passwords do not match.");
        hasError = true;
      }

      if (terms && !terms.checked) {
        var err = form.querySelector('[data-error-for="signupConfirmPassword"]');
        if (err && !hasError) {
          err.textContent = "You must agree to the terms.";
        }
        hasError = true;
      }

      return hasError;
    });
  }

  var bgLayer = document.getElementById("neoBgLayer");
  var halo = document.getElementById("neoHalo");
  var lastX = 0, lastY = 0;
  var targetX = 0, targetY = 0;

  function onMove(e) {
    var rect = shell.getBoundingClientRect();
    var x = (e.clientX - rect.left) / rect.width - 0.5;
    var y = (e.clientY - rect.top) / rect.height - 0.5;
    targetX = x * 18;
    targetY = y * 18;
  }

  shell.addEventListener("mousemove", onMove);

  function animateParallax() {
    lastX += (targetX - lastX) * 0.06;
    lastY += (targetY - lastY) * 0.06;
    if (halo) {
      halo.style.transform =
        "translate3d(" + (-lastX * 0.6) + "px," + (-lastY * 0.6) + "px, 120px)";
    }
    if (bgLayer) {
      bgLayer.style.transform =
        "rotateX(" + (lastY * 0.06) + "deg) rotateY(" + (-lastX * 0.06) + "deg)";
    }
    requestAnimationFrame(animateParallax);
  }
  animateParallax();
})();
