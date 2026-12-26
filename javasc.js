
const passwordInput = document.querySelector("#password");
const toggleButton = document.querySelector("#togglePassword");
const strengthText = document.querySelector("#strengthText");
const scoreText = document.querySelector("#scoreText");
const strengthFill = document.querySelector("#strengthFill");
const feedback = document.querySelector("#feedback");
const commonWarning = document.querySelector("#commonWarning");
const crackTime = document.querySelector("#crackTime");

const commonPasswords = [
    "password",
    "123456",
    "qwerty",
    "admin",
    "letmein",
    "welcome"
];

// Show or hide password
toggleButton.addEventListener("click", function () {
    const isHidden = passwordInput.type === "password";

    passwordInput.type = isHidden ? "text" : "password";
    toggleButton.textContent = isHidden ? "Hide password" : "Show password";
});

// Educational crack-time estimate
function estimateCrackTime(password) {
    if (!password) return "Not available";

    let poolSize = 0;

    if (/[a-z]/.test(password)) poolSize += 26;
    if (/[A-Z]/.test(password)) poolSize += 26;
    if (/[0-9]/.test(password)) poolSize += 10;
    if (/[^A-Za-z0-9]/.test(password)) poolSize += 33;

    if (poolSize === 0) return "Not available";

    // Simplified model: assumes random characters and uniform guessing
    const combinations = Math.pow(poolSize, password.length);
    const guessesPerSecond = 1e9;
    const seconds = combinations / (2 * guessesPerSecond);

    if (seconds < 1) return "Less than a second";
    if (seconds < 60) return `About ${Math.round(seconds)} seconds`;
    if (seconds < 3600) return `About ${Math.round(seconds / 60)} minutes`;
    if (seconds < 86400) return `About ${Math.round(seconds / 3600)} hours`;
    if (seconds < 31536000) {
        return `About ${Math.round(seconds / 86400)} days`;
    }

    const years = seconds / 31536000;

    if (!Number.isFinite(years)) return "An extremely large estimate";
    if (years < 1e6) return `About ${Math.round(years).toLocaleString()} years`;

    return "Over 1 million years";
}

// Check password whenever it changes
passwordInput.addEventListener("input", function () {
    const password = passwordInput.value;

    if (password.length === 0) {
        strengthText.textContent = "No password entered";
        scoreText.textContent = "0/5";
        strengthFill.style.width = "0%";
        strengthFill.style.backgroundColor = "#f16161";

        feedback.textContent = "Start typing to check your password.";
        commonWarning.textContent = "";
        crackTime.textContent = "Estimated time to crack: Not available";

        document.querySelectorAll(".requirements-grid li").forEach(function (item) {
            item.classList.remove("valid");
        });

        return;
    }

    // Check five requirements
    const hasLength = password.length >= 12;
    const hasLowercase = /[a-z]/.test(password);
    const hasUppercase = /[A-Z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSymbol = /[^A-Za-z0-9]/.test(password);

    const requirements = [
        ["#length", hasLength, "12+ characters"],
        ["#lowercase", hasLowercase, "a lowercase letter"],
        ["#uppercase", hasUppercase, "an uppercase letter"],
        ["#number", hasNumber, "a number"],
        ["#symbol", hasSymbol, "a special character"]
    ];

    let score = 0;
    const missingRequirements = [];

    requirements.forEach(function ([selector, passed, description]) {
        document.querySelector(selector).classList.toggle("valid", passed);

        if (passed) {
            score++;
        } else {
            missingRequirements.push(description);
        }
    });

    // Display score and strength
    scoreText.textContent = score + "/5";

    if (score <= 2) {
        strengthText.textContent = "Weak";
        strengthFill.style.backgroundColor = "#f16161";
    } else if (score === 3) {
        strengthText.textContent = "Fair";
        strengthFill.style.backgroundColor = "yellow";
    } else if (score === 4) {
        strengthText.textContent = "Good";
        strengthFill.style.backgroundColor = "#316bde";
    } else {
        strengthText.textContent = "Strong";
        strengthFill.style.backgroundColor = "#78cf98";
    }

    strengthFill.style.width = (score / 5 * 100) + "%";

    // Display missing requirements
    if (missingRequirements.length > 0) {
        feedback.textContent =
            "Missing: " + missingRequirements.join(", ") + ".";
    } else {
        feedback.textContent = "All five requirements satisfied!";
    }

    // Check common passwords and simple predictable patterns
    const normalizedPassword = password.toLowerCase();
    const isCommon = commonPasswords.includes(normalizedPassword);
    const hasPredictablePattern =
    /password|123|1234|abcd|qwerty|admin|welcome/i.test(normalizedPassword);
    if (isCommon || hasPredictablePattern) {
        commonWarning.textContent =
            "Warning: A listed common password or predictable pattern was detected.";
    } else {
        commonWarning.textContent =
            "No listed pattern detected. This does not guarantee security.";
    }
    if (isCommon || hasPredictablePattern) {
    strengthText.textContent = "Weak — predictable";
    strengthFill.style.backgroundColor = "#f16161";
   }

    crackTime.textContent =
        "Illustrative crack-time estimate: " + estimateCrackTime(password) +
        " (assumes random characters and 1 billion guesses/second).";
});


