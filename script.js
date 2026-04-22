const resultEl     = document.getElementById("result");
const expressionEl = document.getElementById("expression");

let expression = "";

function updateDisplay() {
  // Expression line shows what you're typing
  expressionEl.textContent = expression;

  // Result shows a live preview if possible, otherwise mirrors expression
  if (!expression) {
    resultEl.textContent = "0";
    return;
  }

  try {
    const preview = safeEvaluate(expression);
    // Only show preview if it's a valid, different value
    if (Number.isFinite(preview)) {
      resultEl.textContent = formatNumber(preview);
    } else {
      resultEl.textContent = expression;
    }
  } catch {
    // Expression is incomplete (e.g. "80+"), just show what's typed
    resultEl.textContent = expression;
  }
}

function formatNumber(num) {
  if (!Number.isFinite(num)) return "Error";
  return parseFloat(num.toPrecision(12)).toString();
}

function safeEvaluate(expr) {
  // Replace display symbols with JS operators
  let sanitized = expr
    .replace(/×/g, "*")
    .replace(/÷/g, "/");

  // Fix % — replace "number%" with "(number/100)"
  // e.g. 80% → (80/100), 50%200 → (50/100)*200 is ambiguous so we treat % as /100
  sanitized = sanitized.replace(/(\d+\.?\d*)%/g, "($1/100)");

  if (!/^[0-9+\-*/().\/\s]+$/.test(sanitized)) throw new Error("Invalid");
  return Function('"use strict"; return (' + sanitized + ');')();
}

function calculate() {
  try {
    if (!expression.trim()) return;
    const value = safeEvaluate(expression);
    if (!Number.isFinite(value)) {
      resultEl.textContent = "Error";
      return;
    }
    expression = formatNumber(value);
    // After equals: expression line shows what was computed, result shows value
    expressionEl.textContent = expression;
    resultEl.textContent = expression;
  } catch {
    resultEl.textContent = "Error";
  }
}

function clearAll() {
  expression = "";
  updateDisplay();
}

function backspace() {
  expression = expression.slice(0, -1);
  updateDisplay();
}

function append(value) {
  if (resultEl.textContent === "Error") {
    expression = "";
  }
  expression += value;
  updateDisplay();
}

document.querySelectorAll(".btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const { action, value } = btn.dataset;
    if (value) append(value);
    if (action === "clear")  clearAll();
    if (action === "delete") backspace();
    if (action === "equals") calculate();
  });
});

document.addEventListener("keydown", (e) => {
  const key = e.key;
  if (/^[0-9]$/.test(key)) append(key);
  else if (["+", "-", "*", "/", "(", ")", "."].includes(key)) append(key);
  else if (key === "%") append("%");
  else if (key === "Enter" || key === "=") {
    e.preventDefault();
    calculate();
  } else if (key === "Backspace") {
    backspace();
  } else if (key === "Escape") {
    clearAll();
  }
});
