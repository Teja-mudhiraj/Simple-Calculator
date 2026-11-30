
// SELECT HTML ELEMENTS

const expressionDisplay = document.getElementById("expression");

const resultDisplay = document.getElementById("result");

const buttons = document.querySelector(".buttons");


// CALCULATOR STATE

let expression = "";


// CHECK OPERATORS

function isOperator(value) {
    return ["+", "-", "*", "/"].includes(value);
}


// FORMAT RESULT

function formatResult(number) {

    if (!Number.isFinite(number)) {
        throw new Error("Invalid result");
    }

    if (Object.is(number, -0)) {
        number = 0;
    }

    return Number(number.toPrecision(12)).toString();
}


// EXPRESSION PARSER

function calculateExpression(input) {

    const tokens = input.match(
        /(?:\d+\.?\d*|\.\d+)|[+\-*/%]/g
    );

    if (!tokens || tokens.join("") !== input) {
        throw new Error("Invalid expression");
    }

    let position = 0;


    // ADDITION AND SUBTRACTION

    function parseExpression() {

        let value = parseTerm();

        while (
            tokens[position] === "+" ||
            tokens[position] === "-"
        ) {

            const operator = tokens[position++];

            const right = parseTerm();

            if (operator === "+") {
                value += right;
            } else {
                value -= right;
            }

        }

        return value;
    }


    // MULTIPLICATION AND DIVISION

    function parseTerm() {

        let value = parseUnary();

        while (
            tokens[position] === "*" ||
            tokens[position] === "/"
        ) {

            const operator = tokens[position++];

            const right = parseUnary();

            if (operator === "*") {

                value *= right;

            } else {

                if (right === 0) {
                    throw new Error("Cannot divide by zero");
                }

                value /= right;

            }

        }

        return value;
    }


    // POSITIVE AND NEGATIVE VALUES

    function parseUnary() {

        if (tokens[position] === "+") {
            position++;
            return parseUnary();
        }

        if (tokens[position] === "-") {
            position++;
            return -parseUnary();
        }

        return parsePostfix();
    }


    // PERCENTAGE

    function parsePostfix() {

        let value = parsePrimary();

        while (tokens[position] === "%") {

            position++;

            value = value / 100;

        }

        return value;
    }


    // READ NUMBERS

    function parsePrimary() {

        const token = tokens[position];

        if (!token || !/^(?:\d+\.?\d*|\.\d+)$/.test(token)) {
            throw new Error("Invalid input");
        }

        position++;

        return Number(token);
    }


    // CALCULATE FINAL EXPRESSION

    const answer = parseExpression();

    if (position !== tokens.length) {
        throw new Error("Invalid expression");
    }

    if (!Number.isFinite(answer)) {
        throw new Error("Invalid result");
    }

    return answer;
}


// UPDATE CALCULATOR DISPLAY

function updateDisplay() {

    expressionDisplay.textContent =
        expression.replace(/\*/g, "×").replace(/\//g, "÷");

    resultDisplay.classList.remove("error");

    if (expression === "") {

        resultDisplay.textContent = "0";

        return;
    }

    // Incomplete expressions

    if (/[+\-*/.]$/.test(expression)) {

        resultDisplay.textContent = "—";

        return;
    }

    try {

        const result = calculateExpression(expression);

        resultDisplay.textContent = formatResult(result);

    } catch (error) {

        resultDisplay.textContent =
            error.message === "Cannot divide by zero"
                ? "Cannot divide by zero"
                : "Invalid";

        resultDisplay.classList.add("error");

    }

}


// ADD VALUES TO EXPRESSION

function appendValue(value) {

    const lastChar = expression.slice(-1);

    // Add numbers

    if (/^\d$/.test(value)) {

        expression += value;

    }

    // Decimal point

    else if (value === ".") {

        if (
            expression === "" ||
            isOperator(lastChar)
        ) {

            expression += "0.";

        } else {

            const currentNumber = expression.split(/[+\-*/%]/).pop();

            if (!currentNumber.includes(".")) {
                expression += ".";
            }

        }

    }

    // Arithmetic operators

    else if (isOperator(value)) {

        if (expression === "") {

            if (value === "-") {
                expression = "-";
            }

        } else if (isOperator(lastChar)) {

            if (lastChar === "-" && expression.length === 1) {
                return;
            }

            expression =
                expression.slice(0, -1) + value;

        } else if (lastChar !== ".") {

            expression += value;

        }

    }

    // Percentage

    else if (value === "%") {

        if (/\d$/.test(expression)) {
            expression += "%";
        }

    }

    updateDisplay();

}


// CLEAR ALL

function clearCalculator() {

    expression = "";

    updateDisplay();

}


// DELETE LAST CHARACTER

function deleteLast() {

    expression = expression.slice(0, -1);

    updateDisplay();

}


// CHANGE SIGN

function changeSign() {

    const match = expression.match(/(\d*\.?\d+)$/);

    if (!match) {

        if (expression === "") {
            expression = "-";
        } else if (isOperator(expression.slice(-1))) {
            expression += "-";
        }

        updateDisplay();

        return;
    }

    const number = match[0];

    const start = match.index;

    const beforeNumber = expression.slice(0, start);

    // Check for an existing negative sign

    if (
        beforeNumber.endsWith("-") &&
        (
            beforeNumber.length === 1 ||
            isOperator(beforeNumber.slice(-2, -1))
        )
    ) {

        expression =
            beforeNumber.slice(0, -1) + number;

    } else {

        expression =
            beforeNumber + "-" + number;

    }

    updateDisplay();

}


// FINAL CALCULATION

function calculate() {

    if (expression === "") return;

    try {

        const answer = calculateExpression(expression);

        expression = formatResult(answer);

        updateDisplay();

    } catch (error) {

        resultDisplay.textContent = error.message;

        resultDisplay.classList.add("error");

    }

}


// BUTTON CLICK EVENTS

buttons.addEventListener("click", function(event) {

    const button = event.target.closest("button");

    if (!button) return;

    const action = button.dataset.action;

    const value = button.dataset.value;


    if (action === "clear") {

        clearCalculator();

    }

    else if (action === "delete") {

        deleteLast();

    }

    else if (action === "calculate") {

        calculate();

    }

    else if (action === "sign") {

        changeSign();

    }

    else if (value !== undefined) {

        appendValue(value);

    }

});


// KEYBOARD SUPPORT

document.addEventListener("keydown", function(event) {

    const key = event.key;

    if (/^\d$/.test(key)) {

        appendValue(key);

    }

    else if (["+", "-", "*", "/", "%", "."].includes(key)) {

        appendValue(key);

    }

    else if (key === "Enter" || key === "=") {

        event.preventDefault();

        calculate();

    }

    else if (key === "Backspace") {

        deleteLast();

    }

    else if (key === "Escape") {

        clearCalculator();

    }

});


// INITIAL DISPLAY

updateDisplay();
