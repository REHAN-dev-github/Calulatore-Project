const resultEl = document.getElementById("result");
const expressionEl = document.getElementById("expression");

let expression = "";

function updateDisplay() {
  expressionEl.textContent = expression;
  resultEl.textContent = expression || "0";
}

function formatNumber(num) {
  if (!Number.isFinite(num)) return "Error";
  return parseFloat(num.toPrecision(12)).toString();
}

function safeEvaluate(expr) {
  const sanitized = expr.replace(/×/g, "*").replace(/÷/g, "/");
  if (!/^[0-9+\-*/().%\s.]+$/.test(sanitized)) throw new Error("Invalid");
  return Function('"use strict"; return (' + sanitized + ');')();
}

function calculate() {
  try {
    if (!expression.trim()) return;
    const value = safeEvaluate(expression);
    expression = formatNumber(value);
    updateDisplay();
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

    if (action === "clear") clearAll();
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