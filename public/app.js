// ===========================================================
// app.js — Authentication logic for IronNow
// Handles: opening/closing the login modal, role tab switching,
// calling the /login API, and updating the header UI after
// a successful login (showing role name + logout dropdown).
// ===========================================================

let currentUser = null; // { role: "customer" | "admin", username: "..." }

// ── Update header button based on login state ──
function updateAuthUI() {
    const btnLoginLabel = document.getElementById("btn-login-label");
    const btnLoginChevron = document.getElementById("btn-login-chevron");
    const authDropdown = document.getElementById("auth-dropdown");
    const btnLoginMobile = document.getElementById("btn-login-mobile");

    if (currentUser) {
        const roleLabel = currentUser.role.charAt(0).toUpperCase() + currentUser.role.slice(1);
        btnLoginLabel.textContent = `Hi, ${roleLabel}`;
        btnLoginChevron.classList.remove("hidden");
        if (btnLoginMobile) btnLoginMobile.textContent = `Logout (${roleLabel})`;
    } else {
        btnLoginLabel.textContent = "Sign In";
        btnLoginChevron.classList.add("hidden");
        authDropdown.classList.add("hidden");
        if (btnLoginMobile) btnLoginMobile.textContent = "Sign In";
    }

    if (window.lucide) lucide.createIcons();
}

// ── Logout ──
function logout() {
    currentUser = null;
    updateAuthUI();
    document.getElementById("auth-dropdown")?.classList.add("hidden");
}

document.addEventListener("DOMContentLoaded", () => {

    // ── AUTH MODAL open/close ──
    const authModal = document.getElementById("auth-modal");
    const authBackdrop = document.getElementById("auth-backdrop");
    const authSheet = document.getElementById("auth-sheet");

    function openAuth() {
        authModal.classList.remove("hidden");
        authModal.setAttribute("aria-hidden", "false");
        setTimeout(() => {
            authBackdrop.classList.add("opacity-100");
            authSheet.classList.remove("scale-95", "opacity-0");
            authSheet.classList.add("scale-100", "opacity-100");
        }, 10);
        document.body.classList.add("overflow-hidden");
    }

    function closeAuth() {
        authBackdrop.classList.remove("opacity-100");
        authSheet.classList.add("scale-95", "opacity-0");
        authSheet.classList.remove("scale-100", "opacity-100");
        setTimeout(() => {
            authModal.classList.add("hidden");
            authModal.setAttribute("aria-hidden", "true");
        }, 300);
        document.body.classList.remove("overflow-hidden");
    }

    document.getElementById("auth-close-btn").addEventListener("click", closeAuth);
    authBackdrop.addEventListener("click", closeAuth);

    // ── Show password checkbox ──
    const showPasswordCheckbox = document.getElementById("auth-show-password");
    const passwordField = document.getElementById("auth-password");
    showPasswordCheckbox?.addEventListener("change", () => {
        passwordField.type = showPasswordCheckbox.checked ? "text" : "password";
    });

    // ── Force-clear login fields on every load/refresh ──
    // (prevents the browser from restoring old typed values after a reload,
    // since the login state itself is not persisted across refreshes either)
    function clearAuthForm() {
        const form = document.getElementById("auth-form");
        if (!form) return;
        form.reset();
        if (passwordField) passwordField.type = "password";
        if (showPasswordCheckbox) showPasswordCheckbox.checked = false;
        const authMsg = document.getElementById("auth-message");
        if (authMsg) authMsg.textContent = "";
    }
    clearAuthForm();
    // Also clear when navigating back via browser cache (bfcache)
    window.addEventListener("pageshow", clearAuthForm);

    // ── Desktop "Sign In" / role button ──
    document.getElementById("btn-login")?.addEventListener("click", () => {
        if (currentUser) {
            document.getElementById("auth-dropdown").classList.toggle("hidden");
        } else {
            openAuth();
        }
    });

    // ── Logout from dropdown ──
    document.getElementById("btn-logout")?.addEventListener("click", logout);

    // Close dropdown when clicking outside it
    document.addEventListener("click", (e) => {
        const container = document.getElementById("auth-container");
        const dropdown = document.getElementById("auth-dropdown");
        if (container && dropdown && !container.contains(e.target)) {
            dropdown.classList.add("hidden");
        }
    });

    // ── Mobile "Sign In" / logout button ──
    document.getElementById("btn-login-mobile")?.addEventListener("click", () => {
        if (currentUser) {
            logout();
        } else {
            window.closeDrawer?.();
            setTimeout(openAuth, 300);
        }
    });

    // ── Role tab switching (Customer / Admin) ──
    const authRoleTabs = document.querySelectorAll(".auth-role-tab");
    const authRoleInput = document.getElementById("auth-role");
    authRoleTabs.forEach((tab) => {
        tab.addEventListener("click", () => {
            authRoleTabs.forEach((t) => {
                t.classList.remove("active-auth-tab");
                t.classList.add("text-iron-600");
            });
            tab.classList.add("active-auth-tab");
            tab.classList.remove("text-iron-600");
            authRoleInput.value = tab.dataset.role;
        });
    });

    // ── Login form submit ──
    document.getElementById("auth-form").addEventListener("submit", async (e) => {
        e.preventDefault();
        const role = document.getElementById("auth-role").value;
        const username = document.getElementById("auth-username").value;
        const password = document.getElementById("auth-password").value;
        const authMsg = document.getElementById("auth-message");

        authMsg.textContent = "Signing in...";
        authMsg.className = "text-sm font-medium text-iron-500";

        try {
            const response = await fetch("/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ role, username, password }),
            });
            const data = await response.json();

            if (data.success) {
                authMsg.textContent = data.message;
                authMsg.className = "text-sm font-semibold text-emerald-600";

                // Save logged-in user and update header UI
                currentUser = { role: data.role, username: data.user };
                updateAuthUI();

                setTimeout(() => {
                    closeAuth();
                    document.getElementById("auth-form").reset();
                    passwordField.type = "password";
                    if (showPasswordCheckbox) showPasswordCheckbox.checked = false;
                    authMsg.textContent = "";
                }, 800);
            } else {
                authMsg.textContent = data.message;
                authMsg.className = "text-sm font-semibold text-red-600";
            }
        } catch (err) {
            authMsg.textContent = "Something went wrong. Please try again.";
            authMsg.className = "text-sm font-semibold text-red-600";
        }
    });

    // Set initial header state
    updateAuthUI();
});
