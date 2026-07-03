const expressionEl = document.querySelector(".expression");
const resultEl = document.querySelector(".result");
const keys = document.querySelectorAll(".key");

const state = {
  current: "0",
  previous: null,
  operator: null,
  waitingForOperand: false,
  expression: "",
};

function formatDisplay(value) {
  if (value === "Error") return value;
  const num = parseFloat(value);
  if (Number.isNaN(num)) return "0";

  const str = String(value);
  if (str.includes("e") || str.length > 12) {
    return num.toPrecision(10).replace(/\.?0+$/, "");
  }

  const parts = str.split(".");
  parts[0] = Number(parts[0]).toLocaleString("en-US");
  return parts.length > 1 ? `${parts[0]}.${parts[1]}` : parts[0];
}

function updateDisplay() {
  resultEl.textContent = formatDisplay(state.current);
  resultEl.classList.toggle("error", state.current === "Error");
  expressionEl.textContent = state.expression;

  keys.forEach((key) => {
    if (key.dataset.action === "operator") {
      key.classList.toggle("active", key.dataset.value === state.operator);
    }
  });
}

function inputDigit(digit) {
  if (state.current === "Error") reset();

  if (state.waitingForOperand) {
    state.current = digit;
    state.waitingForOperand = false;
  } else {
    state.current = state.current === "0" ? digit : state.current + digit;
  }

  if (state.current.replace(".", "").length > 15) {
    state.current = state.current.slice(0, -1);
  }

  updateDisplay();
}

function inputDecimal() {
  if (state.current === "Error") reset();
  if (state.waitingForOperand) {
    state.current = "0.";
    state.waitingForOperand = false;
  } else if (!state.current.includes(".")) {
    state.current += ".";
  }
  updateDisplay();
}

function compute(a, b, operator) {
  const x = parseFloat(a);
  const y = parseFloat(b);

  switch (operator) {
    case "+":
      return x + y;
    case "-":
      return x - y;
    case "*":
      return x * y;
    case "/":
      if (y === 0) return "Error";
      return x / y;
    default:
      return y;
  }
}

function operatorSymbol(op) {
  return { "+": "+", "-": "−", "*": "×", "/": "÷" }[op] || op;
}

function setOperator(nextOperator) {
  if (state.current === "Error") return;

  const input = state.current;

  if (state.operator && !state.waitingForOperand) {
    const result = compute(state.previous, input, state.operator);
    if (result === "Error") {
      state.current = "Error";
      state.expression = "";
      state.operator = null;
      state.previous = null;
      updateDisplay();
      return;
    }
    state.current = String(result);
    state.previous = state.current;
  } else {
    state.previous = input;
  }

  state.operator = nextOperator;
  state.waitingForOperand = true;
  state.expression = `${formatDisplay(state.previous)} ${operatorSymbol(nextOperator)}`;
  updateDisplay();
}

function calculate() {
  if (state.current === "Error" || !state.operator || state.previous === null) return;

  const result = compute(state.previous, state.current, state.operator);
  state.expression = `${formatDisplay(state.previous)} ${operatorSymbol(state.operator)} ${formatDisplay(state.current)} =`;
  state.current = result === "Error" ? "Error" : String(result);
  state.operator = null;
  state.previous = null;
  state.waitingForOperand = true;
  updateDisplay();
}

function clearAll() {
  state.current = "0";
  state.previous = null;
  state.operator = null;
  state.waitingForOperand = false;
  state.expression = "";
  updateDisplay();
}

function reset() {
  clearAll();
}

function toggleSign() {
  if (state.current === "Error" || state.current === "0") return;
  state.current = state.current.startsWith("-")
    ? state.current.slice(1)
    : "-" + state.current;
  updateDisplay();
}

function applyPercent() {
  if (state.current === "Error") return;
  state.current = String(parseFloat(state.current) / 100);
  updateDisplay();
}

function handleAction(action, value) {
  switch (action) {
    case "digit":
      inputDigit(value);
      break;
    case "decimal":
      inputDecimal();
      break;
    case "operator":
      setOperator(value);
      break;
    case "equals":
      calculate();
      break;
    case "clear":
      clearAll();
      break;
    case "toggle-sign":
      toggleSign();
      break;
    case "percent":
      applyPercent();
      break;
  }
}

keys.forEach((key) => {
  key.addEventListener("click", () => {
    handleAction(key.dataset.action, key.dataset.value);
  });
});

document.addEventListener("keydown", (event) => {
  const { key } = event;

  if (/\d/.test(key)) {
    event.preventDefault();
    inputDigit(key);
    return;
  }

  if (key === ".") {
    event.preventDefault();
    inputDecimal();
    return;
  }

  if (key === "+" || key === "-" || key === "*" || key === "/") {
    event.preventDefault();
    setOperator(key);
    return;
  }

  if (key === "Enter" || key === "=") {
    event.preventDefault();
    calculate();
    return;
  }

  if (key === "Escape") {
    event.preventDefault();
    clearAll();
    return;
  }

  if (key === "Backspace") {
    event.preventDefault();
    if (state.current === "Error" || state.waitingForOperand) return;
    state.current =
      state.current.length <= 1 || (state.current.length === 2 && state.current.startsWith("-"))
        ? "0"
        : state.current.slice(0, -1);
    updateDisplay();
  }
});

updateDisplay();
