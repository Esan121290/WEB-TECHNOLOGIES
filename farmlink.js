// FarmLink: Combined cart, checkout, form validation, password strength, DOM add/remove, and marketplace logic

// ==========================================
// 1. CART & CHECKOUT (from script.js)
// ==========================================
var prices = [40, 35, 25, 120];
var originalQuantities = [2, 1, 2, 1];

function getQuantities() {
    var saved = localStorage.getItem("farmQuantities");
    if (saved == null) {
        return originalQuantities;
    }
    return JSON.parse(saved);
}

function getDiscount(subtotal) {
    if (localStorage.getItem("farmCoupon") == "FARM10") {
        return Math.round(subtotal * 0.10);
    }
    return 0;
}

function getSubtotal(quantities) {
    var subtotal = 0;
    for (var i = 0; i < prices.length; i++) {
        subtotal = subtotal + prices[i] * quantities[i];
    }
    return subtotal;
}

function showCart() {
    var quantities = getQuantities();
    for (var i = 0; i < prices.length; i++) {
        var qtyEl = document.getElementById("qty" + i);
        var rowEl = document.getElementById("row" + i);
        if (qtyEl) qtyEl.value = quantities[i];
        if (rowEl) rowEl.innerHTML = "৳" + prices[i] * quantities[i];
    }
    var subtotal = getSubtotal(quantities);
    var discount = getDiscount(subtotal);
    var subEl = document.getElementById("subtotal");
    var discEl = document.getElementById("discount");
    var totalEl = document.getElementById("grandTotal");
    if (subEl) subEl.innerHTML = "৳" + subtotal;
    if (discEl) discEl.innerHTML = "৳" + discount;
    if (totalEl) totalEl.innerHTML = "৳" + (subtotal - discount + 50);
}

function updateCart() {
    var quantities = [];
    var errEl = document.getElementById("quantityError");
    if (errEl) errEl.innerHTML = "";

    for (var i = 0; i < prices.length; i++) {
        var value = document.getElementById("qty" + i).value;
        var quantity = Number(value);
        if (value == "" || quantity <= 0 || quantity % 1 != 0 || isNaN(quantity)) {
            if (errEl) errEl.innerHTML = "Enter a positive whole number for every product.";
            return false;
        }
        quantities.push(quantity);
    }
    localStorage.setItem("farmQuantities", JSON.stringify(quantities));
    showCart();
    return false;
}

function startCart() {
    var savedCoupon = localStorage.getItem("farmCoupon");
    var couponInput = document.getElementById("coupon");
    if (savedCoupon == "FARM10" && couponInput) {
        couponInput.value = savedCoupon;
    }
    showCart();
}

function couponChanged() {
    var couponInput = document.getElementById("coupon");
    if (!couponInput) return;
    var coupon = couponInput.value.trim().toUpperCase();
    if (coupon != localStorage.getItem("farmCoupon")) {
        localStorage.removeItem("farmCoupon");
        showCart();
    }
    var errEl = document.getElementById("couponError");
    var msgEl = document.getElementById("couponMessage");
    if (errEl) errEl.innerHTML = "";
    if (msgEl) msgEl.innerHTML = "";
}

function applyCoupon() {
    var couponInput = document.getElementById("coupon");
    var coupon = couponInput ? couponInput.value.trim().toUpperCase() : "";
    var errEl = document.getElementById("couponError");
    var msgEl = document.getElementById("couponMessage");
    if (errEl) errEl.innerHTML = "";
    if (msgEl) msgEl.innerHTML = "";

    if (coupon == "") {
        localStorage.removeItem("farmCoupon");
        if (errEl) errEl.innerHTML = "Please enter a coupon code.";
    } else if (coupon != "FARM10") {
        localStorage.removeItem("farmCoupon");
        if (errEl) errEl.innerHTML = "Invalid coupon code.";
    } else {
        localStorage.setItem("farmCoupon", coupon);
        if (msgEl) msgEl.innerHTML = "Coupon applied! 10% discount added.";
    }
    showCart();
    return false;
}

function removeCoupon() {
    localStorage.removeItem("farmCoupon");
    var couponInput = document.getElementById("coupon");
    var errEl = document.getElementById("couponError");
    var msgEl = document.getElementById("couponMessage");
    if (couponInput) couponInput.value = "";
    if (errEl) errEl.innerHTML = "";
    if (msgEl) msgEl.innerHTML = "Coupon removed.";
    showCart();
}

function showCheckout() {
    var quantities = getQuantities();
    for (var i = 0; i < prices.length; i++) {
        var rowEl = document.getElementById("checkoutRow" + i);
        if (rowEl) {
            rowEl.innerHTML = "৳" + prices[i] * quantities[i] + " (" + quantities[i] + " kg)";
        }
    }
    var subtotal = getSubtotal(quantities);
    var discount = getDiscount(subtotal);
    var subEl = document.getElementById("checkoutSubtotal");
    var discEl = document.getElementById("checkoutDiscount");
    var totalEl = document.getElementById("checkoutGrandTotal");
    if (subEl) subEl.innerHTML = "৳" + subtotal;
    if (discEl) discEl.innerHTML = "৳" + discount;
    if (totalEl) totalEl.innerHTML = "৳" + (subtotal - discount + 50);
}

function checkDelivery() {
    var fields = ["fullName", "address", "division", "district", "upazila"];
    var errors = ["nameError", "addressError", "divisionError", "districtError", "upazilaError"];
    var valid = true;
    for (var i = 0; i < fields.length; i++) {
        var el = document.getElementById(fields[i]);
        var errEl = document.getElementById(errors[i]);
        var value = el ? el.value.trim() : "";
        if (errEl) errEl.innerHTML = "";
        if (value == "") {
            if (errEl) errEl.innerHTML = "This field is required.";
            valid = false;
        }
    }

    var phoneEl = document.getElementById("phone");
    var phoneErr = document.getElementById("phoneError");
    var phone = phoneEl ? phoneEl.value.trim() : "";
    if (phoneErr) phoneErr.innerHTML = "";
    if (!/^01[0-9]{9}$/.test(phone)) {
        if (phoneErr) phoneErr.innerHTML = "Enter a valid 11-digit phone number starting with 01.";
        valid = false;
    }

    var msgEl = document.getElementById("deliveryMessage");
    if (msgEl) msgEl.innerHTML = valid ? "Delivery information is valid." : "";
    return false;
}

function deliveryValid() {
    checkDelivery();
    var errors = ["nameError", "phoneError", "addressError", "divisionError", "districtError", "upazilaError"];
    for (var i = 0; i < errors.length; i++) {
        var el = document.getElementById(errors[i]);
        if (el && el.innerHTML != "") {
            return false;
        }
    }
    return true;
}

function checkPayment() {
    var methods = document.getElementsByName("payment");
    var selected = false;
    for (var i = 0; i < methods.length; i++) {
        if (methods[i].checked) {
            selected = true;
        }
    }
    var errEl = document.getElementById("paymentError");
    var msgEl = document.getElementById("paymentMessage");
    if (errEl) errEl.innerHTML = selected ? "" : "Please select a payment method.";
    if (msgEl) msgEl.innerHTML = selected ? "Payment method selected." : "";
    return false;
}

function paymentValid() {
    checkPayment();
    var errEl = document.getElementById("paymentError");
    return !errEl || errEl.innerHTML == "";
}

function checkPreferences() {
    var dateEl = document.getElementById("deliveryDate");
    var timeEl = document.getElementById("deliveryTime");
    var date = dateEl ? dateEl.value : "";
    var time = timeEl ? timeEl.value : "";

    var today = new Date();
    var year = today.getFullYear();
    var month = ("0" + (today.getMonth() + 1)).slice(-2);
    var day = ("0" + today.getDate()).slice(-2);
    var todayText = year + "-" + month + "-" + day;

    var dateErr = document.getElementById("dateError");
    var timeErr = document.getElementById("timeError");
    if (dateErr) dateErr.innerHTML = "";
    if (timeErr) timeErr.innerHTML = "";

    if (date == "") {
        if (dateErr) dateErr.innerHTML = "Please select a delivery date.";
    } else if (date < todayText) {
        if (dateErr) dateErr.innerHTML = "Delivery date cannot be in the past.";
    }

    if (time == "") {
        if (timeErr) timeErr.innerHTML = "Please select a delivery time.";
    }

    var valid = (!dateErr || dateErr.innerHTML == "") && (!timeErr || timeErr.innerHTML == "");
    var msgEl = document.getElementById("preferencesMessage");
    if (msgEl) msgEl.innerHTML = valid ? "Delivery preferences saved." : "";
    return false;
}

function preferencesValid() {
    checkPreferences();
    var dateErr = document.getElementById("dateError");
    var timeErr = document.getElementById("timeError");
    return (!dateErr || dateErr.innerHTML == "") && (!timeErr || timeErr.innerHTML == "");
}

function placeOrder() {
    var goodDelivery = deliveryValid();
    var goodPayment = paymentValid();
    var goodPreferences = preferencesValid();
    var errEl = document.getElementById("orderError");
    var msgEl = document.getElementById("orderMessage");
    if (errEl) errEl.innerHTML = "";
    if (msgEl) msgEl.innerHTML = "";

    if (goodDelivery && goodPayment && goodPreferences) {
        if (msgEl) msgEl.innerHTML = "Order details confirmed successfully!";
    } else {
        if (errEl) errEl.innerHTML = "Please correct the errors in the forms above.";
    }
}


// ==========================================
// 2. SIMPLE FORM HELPERS + DOM ADD / REMOVE
// ==========================================
function isEmpty(value) {
    return !value || value.trim() === "";
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

// Bangladeshi mobile: 013-019 + 8 digits, optional +880 / 880 in front
function isValidBDPhone(phone) {
    var cleaned = phone.replace(/[\s-]/g, "");
    return /^(?:\+?88)?01[3-9][0-9]{8}$/.test(cleaned);
}

// ONE shared set of messages / error functions, used by every form on every page.
// If the page already has <p class="error" id="fieldIdError"> that paragraph is used.
// If not, an error paragraph is created (DOM add) and deleted later (DOM remove).
var PHONE_MESSAGE = "Enter a valid Bangladeshi mobile number (e.g. 01712345678).";

// DOM MANIPULATION 1 (ADD): show an error under a field
function showError(inputEl, message) {
    // page already has its own error paragraph (e.g. id="supportEmailError")
    var staticEl = document.getElementById(inputEl.id + "Error");
    if (staticEl) {
        staticEl.textContent = message;
        inputEl.setAttribute("aria-invalid", "true");
        return;
    }

    // otherwise create a new error paragraph
    var errId = inputEl.id + "-error";
    var existing = document.getElementById(errId);
    if (existing) {
        existing.textContent = message;
        return;
    }

    var p = document.createElement("p");
    p.id = errId;
    p.className = "error dynamic-field-error";
    p.textContent = message;

    var anchor = inputEl;
    if (inputEl.type == "checkbox") {
        anchor = inputEl.parentNode;
    }
    anchor.parentNode.insertBefore(p, anchor.nextSibling);
    inputEl.setAttribute("aria-invalid", "true");
}

// DOM MANIPULATION 2 (REMOVE): remove the error of one field
function clearFieldError(inputEl) {
    var staticEl = document.getElementById(inputEl.id + "Error");
    if (staticEl) {
        staticEl.textContent = "";
    }
    var dynamicEl = document.getElementById(inputEl.id + "-error");
    if (dynamicEl) {
        dynamicEl.parentNode.removeChild(dynamicEl);
    }
    inputEl.removeAttribute("aria-invalid");
}

// Clear every error / banner inside a form
function clearFormMessages(form) {
    var created = form.querySelectorAll(".dynamic-field-error, .dynamic-form-banner");
    for (var i = 0; i < created.length; i++) {
        created[i].parentNode.removeChild(created[i]);
    }
    var fixed = form.querySelectorAll("p.error[id$='Error']");
    for (var k = 0; k < fixed.length; k++) {
        fixed[k].textContent = "";
    }
    var invalids = form.querySelectorAll("[aria-invalid='true']");
    for (var j = 0; j < invalids.length; j++) {
        invalids[j].removeAttribute("aria-invalid");
    }
}

// Show one success/error message at the bottom of a form
function showBanner(form, message, isSuccess) {
    var old = form.querySelectorAll(".dynamic-form-banner");
    for (var i = 0; i < old.length; i++) {
        old[i].parentNode.removeChild(old[i]);
    }
    var p = document.createElement("p");
    p.className = (isSuccess ? "success" : "error") + " dynamic-form-banner";
    p.textContent = message;
    form.appendChild(p);
}


// ==========================================
// 3. INTERNATIONAL PASSWORD CHECKER
// ==========================================
function validateInternationalPassword(password, options = {}) {
  const config = {
    minLength: 8,
    maxLength: 128,
    requireUppercase: true,
    requireLowercase: true,
    requireNumber: true,
    requireSpecial: true,
    allowSpaces: false,
    ...options,
  };

  const errors = [];

  // Normalize to NFC so composed and decomposed accents (e.g., é vs e + ´) are treated equally
  const normalized = password.normalize("NFC");

  // Use Array.from() to accurately count visible glyphs/emojis instead of UTF-16 code units
  const charCount = Array.from(normalized).length;

  // 1. Length Check
  if (charCount < config.minLength) {
    errors.push(`Password must be at least ${config.minLength} characters long.`);
  }
  if (charCount > config.maxLength) {
    errors.push(`Password must not exceed ${config.maxLength} characters.`);
  }

  // 2. Space Check
  if (!config.allowSpaces && /\s/u.test(normalized)) {
    errors.push("Password cannot contain spaces.");
  }

  // 3. International Uppercase Letter (\p{Lu})
  if (config.requireUppercase && !/\p{Lu}/u.test(normalized)) {
    errors.push("Password must contain at least one uppercase letter.");
  }

  // 4. International Lowercase Letter (\p{Ll})
  if (config.requireLowercase && !/\p{Ll}/u.test(normalized)) {
    errors.push("Password must contain at least one lowercase letter.");
  }

  // 5. Numeric Digit (\p{N} covers ASCII 0-9 and international digits)
  if (config.requireNumber && !/\p{N}/u.test(normalized)) {
    errors.push("Password must contain at least one number.");
  }

  // 6. Special Character (Punctuation \p{P} or Symbols \p{S})
  if (config.requireSpecial && !/[\p{P}\p{S}]/u.test(normalized)) {
    errors.push("Password must contain at least one special character or symbol.");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

// Used by the live strength meter on the register page
function evaluatePasswordStrength(password) {
    var result = validateInternationalPassword(password || "");
    var level = "Weak";
    var color = "#bc2020";
    if (result.isValid) {
        level = "Strong";
        color = "#23613a";
    } else if (result.errors.length <= 2) {
        level = "Medium";
        color = "#b36b00";
    }
    return {
        level: level,
        color: color,
        isStrong: result.isValid,
        errors: result.errors
    };
}

function initPasswordStrengthMeter(passwordInput) {
    if (!passwordInput) return;

    var meter = document.createElement("p");
    meter.id = passwordInput.id + "-strength-meter";
    meter.style.fontSize = "13px";
    meter.style.margin = "6px 0 2px";
    meter.style.fontWeight = "bold";
    meter.style.display = "none";
    passwordInput.parentNode.insertBefore(meter, passwordInput.nextSibling);

    passwordInput.addEventListener("input", function () {
        var val = passwordInput.value;
        if (!val) {
            meter.style.display = "none";
            meter.textContent = "";
            return;
        }

        var result = evaluatePasswordStrength(val);
        meter.style.display = "block";
        meter.style.color = result.color;

        if (result.isStrong) {
            meter.textContent = "Password Strength: Strong";
        } else {
            meter.textContent = "Password Strength: " + result.level + " - " + result.errors.join(" ");
        }
    });
}


// ==========================================
// 4. FORM VALIDATION (login, register, forgot password)
// ==========================================
function initLoginValidation() {
    var roleEl = document.getElementById("role");
    var emailEl = document.getElementById("email");
    var passEl = document.getElementById("password");
    if (!roleEl || !emailEl || !passEl) return;

    var form = roleEl.form;
    form.setAttribute("novalidate", "novalidate");

    form.addEventListener("submit", function (e) {
        e.preventDefault();
        clearFormMessages(form);
        var valid = true;

        if (isEmpty(roleEl.value)) {
            showError(roleEl, "Please select a role.");
            valid = false;
        }
        if (isEmpty(emailEl.value)) {
            showError(emailEl, "Email is required.");
            valid = false;
        } else if (!isValidEmail(emailEl.value)) {
            showError(emailEl, "Please enter a valid email address.");
            valid = false;
        }
        if (isEmpty(passEl.value)) {
            showError(passEl, "Password is required.");
            valid = false;
        }

        if (valid) {
            showBanner(form, "Details look good! Login check is ready for database connection.", true);
        }
    });
}

function initRegisterValidation() {
    var nameEl = document.getElementById("fullName");
    var emailEl = document.getElementById("email");
    var phoneEl = document.getElementById("phone");
    var addrEl = document.getElementById("address");
    var passEl = document.getElementById("password");
    var confirmEl = document.getElementById("confirmPassword");
    var termsEl = document.getElementById("terms");
    if (!nameEl || !emailEl || !phoneEl || !passEl || !confirmEl) return;

    var form = nameEl.form;
    form.setAttribute("novalidate", "novalidate");

    initPasswordStrengthMeter(passEl);

    // live check: do both passwords match?
    confirmEl.addEventListener("input", checkConfirmLive);
    passEl.addEventListener("input", checkConfirmLive);

    function checkConfirmLive() {
        if (confirmEl.value === "") {
            clearFieldError(confirmEl);
        } else if (passEl.value !== confirmEl.value) {
            showError(confirmEl, "Passwords do not match.");
        } else {
            clearFieldError(confirmEl);
        }
    }

    form.addEventListener("submit", function (e) {
        e.preventDefault();
        clearFormMessages(form);
        var valid = true;

        if (isEmpty(nameEl.value)) {
            showError(nameEl, "Full name is required.");
            valid = false;
        } else if (!validName(nameEl.value.trim())) {
            showError(nameEl, "Enter a valid full name.");
            valid = false;
        }

        if (isEmpty(emailEl.value)) {
            showError(emailEl, "Email is required.");
            valid = false;
        } else if (!isValidEmail(emailEl.value)) {
            showError(emailEl, "Please enter a valid email address.");
            valid = false;
        }

        if (isEmpty(phoneEl.value)) {
            showError(phoneEl, "Phone number is required.");
            valid = false;
        } else if (!isValidBDPhone(phoneEl.value)) {
            showError(phoneEl, PHONE_MESSAGE);
            valid = false;
        }

        if (addrEl && isEmpty(addrEl.value)) {
            showError(addrEl, "Address is required.");
            valid = false;
        }

        if (isEmpty(passEl.value)) {
            showError(passEl, "Password is required.");
            valid = false;
        } else {
            var pwCheck = validateInternationalPassword(passEl.value);
            if (!pwCheck.isValid) {
                showError(passEl, pwCheck.errors.join(" "));
                valid = false;
            }
        }

        if (isEmpty(confirmEl.value)) {
            showError(confirmEl, "Please confirm your password.");
            valid = false;
        } else if (passEl.value !== confirmEl.value) {
            showError(confirmEl, "Passwords do not match.");
            valid = false;
        }

        if (termsEl && !termsEl.checked) {
            showError(termsEl, "You must agree to the terms and conditions.");
            valid = false;
        }

        if (valid) {
            showBanner(form, "Registration details verified. Ready for database save.", true);
        }
    });
}

function initForgotPasswordValidation() {
    var heading = document.querySelector("h2");
    if (!heading || heading.textContent.indexOf("Forgot Password") === -1) return;

    var emailEl = document.getElementById("email");
    if (!emailEl) return;

    var form = emailEl.form;
    form.setAttribute("novalidate", "novalidate");

    form.addEventListener("submit", function (e) {
        e.preventDefault();
        clearFormMessages(form);

        if (isEmpty(emailEl.value)) {
            showError(emailEl, "Please enter your registered email address.");
            return;
        }
        if (!isValidEmail(emailEl.value)) {
            showError(emailEl, "Please enter a valid email address.");
            return;
        }

        showBanner(form, "Reset request format verified. Connect backend/database to send real reset emails.", true);
    });
}


// ==========================================
// 5. MARKETPLACE: SEARCH + SAVED ITEMS (DOM add / remove)
// ==========================================
function searchProducts() {
    var searchInput = document.querySelector(".search-bar input[type='search']");
    var cards = document.querySelectorAll(".listing .product");
    var emptyMsg = document.getElementById("noResultsMsg");
    var query = searchInput.value.trim().toLowerCase();
    var visibleCount = 0;

    for (var i = 0; i < cards.length; i++) {
        // the product name (h3) and its category (first p)
        var name = cards[i].querySelector("h3").textContent.toLowerCase();
        var category = cards[i].querySelector("p").textContent.toLowerCase();

        if (query === "" || name.indexOf(query) !== -1 || category.indexOf(query) !== -1) {
            cards[i].style.display = "";
            visibleCount++;
        } else {
            cards[i].style.display = "none";
        }
    }

    emptyMsg.style.display = visibleCount === 0 ? "block" : "none";
}

// show/hide the "empty" note and the "Clear All" button
function updateSavedPanel() {
    var items = document.getElementById("savedItemsList").getElementsByTagName("li");
    var hasItems = items.length > 0;
    document.getElementById("savedEmptyNote").style.display = hasItems ? "none" : "block";
    document.getElementById("savedClearBtn").style.display = hasItems ? "inline-block" : "none";
}

function addSaveButton(card) {
    var productName = card.querySelector("h3").textContent.trim();
    var priceText = card.querySelector(".price").textContent.trim();

    var saveBtn = document.createElement("button");
    saveBtn.type = "button";
    saveBtn.className = "secondary";
    saveBtn.textContent = "Save";
    saveBtn.style.marginLeft = "6px";
    card.appendChild(saveBtn);

    saveBtn.addEventListener("click", function () {
        var savedList = document.getElementById("savedItemsList");

        // do not save the same product twice
        var existing = savedList.getElementsByTagName("li");
        for (var i = 0; i < existing.length; i++) {
            if (existing[i].getAttribute("data-name") === productName) {
                return;
            }
        }

        // DOM MANIPULATION 1 (ADD): create a list item and add it to the saved list
        var item = document.createElement("li");
        item.setAttribute("data-name", productName);
        item.textContent = productName + " (" + priceText + ") ";

        var removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.textContent = "Remove";
        removeBtn.style.padding = "2px 8px";
        removeBtn.style.fontSize = "12px";
        item.appendChild(removeBtn);
        savedList.appendChild(item);

        // DOM MANIPULATION 2 (REMOVE): delete this list item from the saved list
        removeBtn.addEventListener("click", function () {
            savedList.removeChild(item);
            updateSavedPanel();
        });

        updateSavedPanel();
    });
}

function initMarketplaceFeatures() {
    var grid = document.querySelector(".listing .products");
    var sidebar = document.querySelector(".sidebar");
    if (!grid) return;

    // --- search ---
    var searchForm = document.querySelector(".search-bar");
    if (searchForm) {
        var searchInput = searchForm.querySelector("input[type='search']");

        var emptyMsg = document.createElement("p");
        emptyMsg.id = "noResultsMsg";
        emptyMsg.className = "error";
        emptyMsg.textContent = "No matching products found.";
        emptyMsg.style.display = "none";
        grid.parentNode.insertBefore(emptyMsg, grid.nextSibling);

        searchInput.addEventListener("input", searchProducts);
        searchForm.addEventListener("submit", function (e) {
            e.preventDefault();
            searchProducts();
        });
    }

    // --- saved items panel (inside the sidebar) ---
    if (!sidebar) return;

    var heading = document.createElement("h3");
    heading.textContent = "Saved Items";

    var emptyNote = document.createElement("p");
    emptyNote.id = "savedEmptyNote";
    emptyNote.textContent = "No items saved yet. Click 'Save' on any product.";

    var savedList = document.createElement("ul");
    savedList.id = "savedItemsList";
    savedList.style.paddingLeft = "18px";

    var clearBtn = document.createElement("button");
    clearBtn.id = "savedClearBtn";
    clearBtn.type = "button";
    clearBtn.className = "secondary";
    clearBtn.textContent = "Clear All";
    clearBtn.style.display = "none";

    sidebar.appendChild(heading);
    sidebar.appendChild(emptyNote);
    sidebar.appendChild(savedList);
    sidebar.appendChild(clearBtn);

    clearBtn.addEventListener("click", function () {
        while (savedList.firstChild) {
            savedList.removeChild(savedList.firstChild);
        }
        updateSavedPanel();
    });

    var cards = grid.querySelectorAll(".product");
    for (var i = 0; i < cards.length; i++) {
        addSaveButton(cards[i]);
    }
}


// ==========================================
// 6. DASHBOARDS, FARMER REGISTRATION & SUPPORT (from script.js)
// ==========================================

/* ---------- Small helpers ---------- */
function byId(id) { return document.getElementById(id); }
function valueOf(id) { var el = byId(id); return el ? el.value.trim() : ""; }
function setText(id, msg) { var el = byId(id); if (el) el.textContent = msg || ""; }

function validName(v)  { return /^[A-Za-z\u0980-\u09FF][A-Za-z\u0980-\u09FF .'-]{1,59}$/.test(v); }
function validTitle(v) { return /^[A-Za-z0-9\u0980-\u09FF][A-Za-z0-9\u0980-\u09FF .,'&()-]{1,59}$/.test(v); }
function validEmail(v) { return isValidEmail(v); }   // same rule as the login/register pages
function validPhone(v) { return isValidBDPhone(v); } // same rule as the register page

function readStore(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) || fallback; }
  catch (e) { return fallback; }
}
function writeStore(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; }
  catch (e) { return false; }
}

/*
  rules: [fieldId, isValid, errorMessage]
  Each field's error paragraph is "<fieldId>Error".
  Returns true when every rule passes; focuses the first bad field.
*/
function runRules(rules) {
  var firstBad = null;
  rules.forEach(function (r) {
    var field = byId(r[0]);
    var bad = !r[1];
    if (!field) return;
    if (bad) {
      showError(field, r[2]);      // shared error function
    } else {
      clearFieldError(field);      // shared error function
    }
    if (bad && !firstBad) firstBad = field;
  });
  if (firstBad) firstBad.focus();
  return !firstBad;
}

/* ---------- Farmer dashboard: product form ---------- */
var DEFAULT_PRODUCTS = [
  { name: "Tomatoes", category: "Vegetables", price: 100 },
  { name: "Rice",     category: "Grains",     price: 110 },
  { name: "Potatoes", category: "Vegetables", price: 30 }
];

function loadProducts() {
  var map = {}, order = [];
  DEFAULT_PRODUCTS.concat(readStore("farmProducts", [])).forEach(function (p) {
    var key = String(p.name).toLowerCase();
    if (!(key in map)) order.push(key);
    map[key] = p;
  });
  return order.map(function (k) { return map[k]; });
}

function renderProducts() {
  var body = byId("productRows");
  if (!body) return;
  body.innerHTML = "";
  loadProducts().forEach(function (p, i) {
    var tr = document.createElement("tr");
    var cells = [(i + 1) + ". " + p.name, p.category || "-", "\u09F3" + p.price + " / kg"];
    cells.forEach(function (text) {
      var td = document.createElement("td");
      td.textContent = text;
      tr.appendChild(td);
    });
    var action = document.createElement("td");
    var link = document.createElement("a");
    link.className = "small-action";
    link.href = "#add-product";
    link.textContent = "Edit";
    link.setAttribute("data-index", i);
    action.appendChild(link);
    tr.appendChild(action);
    body.appendChild(tr);
  });
}

function fillProductForm(p) {
  byId("productName").value = p.name || "";
  byId("productCategory").value = p.category || "";
  byId("productPrice").value = p.price || "";
  byId("productStock").value = p.stock || "";
  byId("productDescription").value = p.description || "";
  setText("productSuccess", "");
  byId("productName").focus();
}

function validateProductForm() {
  var name = valueOf("productName"),
      category = valueOf("productCategory"),
      priceText = valueOf("productPrice"),
      stockText = valueOf("productStock"),
      description = valueOf("productDescription"),
      price = Number(priceText),
      stock = Number(stockText);

  var ok = runRules([
    ["productName", validTitle(name), "Enter a valid product name (2\u201360 characters)."],
    ["productCategory", !!category, "Please select a product category."],
    ["productPrice", priceText !== "" && isFinite(price) && price > 0 && price <= 100000,
      "Enter a price greater than \u09F30 and no more than \u09F3100,000."],
    ["productStock", stockText !== "" && Number.isInteger(stock) && stock >= 1 && stock <= 100000,
      "Enter a whole-number quantity between 1 and 100,000 kg."],
    ["productDescription", description.length >= 10 && description.length <= 500,
      "Description must contain 10\u2013500 characters."]
  ]);

  setText("productSuccess", "");
  if (!ok) return false;

  var saved = readStore("farmProducts", []);
  var entry = { name: name, category: category, price: price, stock: stock,
                description: description, updatedAt: new Date().toISOString() };
  var at = -1;
  saved.forEach(function (p, i) { if (String(p.name).toLowerCase() === name.toLowerCase()) at = i; });
  if (at >= 0) saved[at] = entry; else saved.push(entry);

  if (writeStore("farmProducts", saved)) {
    setText("productSuccess", at >= 0 ? "Product updated successfully." : "Product saved successfully.");
    byId("productForm").reset();
    renderProducts();
  } else {
    setText("productSuccess", "Could not save in this browser. Please check your storage settings.");
  }
  return false;
}

// /* ---------- Registration ---------- */
// function validateRegistrationForm() {
//   var ok = runRules([
//     ["regName", validName(valueOf("regName")), "Enter a valid full name."],
//     ["regEmail", validEmail(valueOf("regEmail")), "Enter a valid email address."],
//     ["regPhone", validPhone(valueOf("regPhone")), PHONE_MESSAGE],
//     ["farmName", valueOf("farmName").length >= 2, "Farm name must contain at least 2 characters."],
//     ["regLocation", valueOf("regLocation").length >= 4, "Enter your farm location."],
//     ["farmType", !!valueOf("farmType"), "Please select a product category."],
//     ["regDetails", valueOf("regDetails").length >= 15, "Please write at least 15 characters about your farm."],
//     ["regAgree", byId("regAgree").checked, "Please confirm that your information is accurate."]
//   ]);

//   setText("registrationSuccess", "");
//   if (!ok) return false;

//   writeStore("farmRegistration", {
//     name: valueOf("regName"), email: valueOf("regEmail"), phone: valueOf("regPhone"),
//     farm: valueOf("farmName"), location: valueOf("regLocation"),
//     category: valueOf("farmType"), details: valueOf("regDetails")
//   });
//   setText("registrationSuccess", "Thank you! Your registration has been submitted for review.");
//   byId("registrationForm").reset();
//   return false;
// }

/* ---------- Admin: farmer verification ---------- */
function validateVerificationForm() {
  var id = valueOf("farmerId"), name = valueOf("verifiedFarmerName"),
      loc = valueOf("farmLocation"), status = valueOf("verificationStatus"),
      remarks = valueOf("adminRemarks");

  var ok = runRules([
    ["farmerId", /^FL-[0-9]{2,8}$/i.test(id), "Use an application ID such as FL-245."],
    ["verifiedFarmerName", validName(name), "Enter a valid farmer name."],
    ["farmLocation", loc.length >= 4, "Enter the farm location."],
    ["verificationStatus", !!status, "Select an approval decision."],
    ["adminRemarks", remarks.length >= 5, "Remarks must contain at least 5 characters."]
  ]);

  setText("verificationSuccess", "");
  if (!ok) return false;

  writeStore("farmVerification", { id: id, name: name, location: loc, status: status, remarks: remarks });
  setText("verificationSuccess", "Decision recorded: " + id.toUpperCase() + " marked as " + status + ".");
  byId("verificationForm").reset();
  return false;
}

/* ---------- Support ---------- */
function validateSupportForm() {
  var name = valueOf("supportName"), email = valueOf("supportEmail"),
      phone = valueOf("supportPhone"), category = valueOf("issueCategory"),
      subject = valueOf("supportSubject"), message = valueOf("supportMessage");

  var ok = runRules([
    ["supportName", validName(name), "Enter your name (at least 2 characters)."],
    ["supportEmail", validEmail(email), "Enter a valid email address."],
    ["supportPhone", phone === "" || validPhone(phone), PHONE_MESSAGE + " Or leave it blank."],
    ["issueCategory", !!category, "Please choose an issue category."],
    ["supportSubject", subject.length >= 4, "Subject must contain at least 4 characters."],
    ["supportMessage", message.length >= 20, "Message must contain at least 20 characters."]
  ]);

  setText("supportSuccess", "");
  if (!ok) return false;

  writeStore("farmSupportRequest", { name: name, email: email, phone: phone,
    category: category, subject: subject, message: message });
  setText("supportSuccess", "Thanks! Your support request has been sent. We'll get back to you soon.");
  byId("supportForm").reset();
  return false;
}



// ==========================================
// 7. PAGE SETUP (runs once for every page)
// ==========================================
document.addEventListener("DOMContentLoaded", function () {

  // login, register, forgot password, marketplace
  initLoginValidation();
  initRegisterValidation();
  initForgotPasswordValidation();
  initMarketplaceFeatures();

  // Link every field to its error message and clear errors as the user fixes them
  var errors = document.querySelectorAll(".error");
  Array.prototype.forEach.call(errors, function (err) {
    var field = byId(err.id.replace(/Error$/, ""));
    if (!field) return;
    field.setAttribute("aria-describedby", err.id);
    var clear = function () { err.textContent = ""; field.removeAttribute("aria-invalid"); };
    field.addEventListener("input", clear);
    field.addEventListener("change", clear);
  });

  // Farmer dashboard: product table + Edit buttons
  renderProducts();
  var rows = byId("productRows");
  if (rows) {
    rows.addEventListener("click", function (e) {
      var link = e.target.closest("a[data-index]");
      if (!link) return;
      var p = loadProducts()[Number(link.getAttribute("data-index"))];
      if (p) fillProductForm(p);
    });
  }

  // Admin dashboard: Review buttons pre-fill the verification form
  Array.prototype.forEach.call(document.querySelectorAll("[data-review]"), function (btn) {
    btn.addEventListener("click", function () {
      byId("farmerId").value = btn.getAttribute("data-review");
      byId("verifiedFarmerName").focus();
    });
  });
});
