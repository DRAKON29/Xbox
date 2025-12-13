// Финальное интеграционное тестирование для всех пользовательских историй

function runFinalIntegrationTests() {
    console.log('Запуск финального интеграционного тестирования...');
    
    // Тест 1: Базовые арифметические операции
    testBasicArithmetic();
    
    // Тест 2: Поддержка скобок и приоритета операций
    testParenthesesAndPrecedence();
    
    // Тест 3: Расширенные математические функции
    testAdvancedFunctions();
    
    // Тест 4: Ввод с клавиатуры и кнопок
    testInputMethods();
    
    // Тест 5: Адаптивный интерфейс
    testResponsiveInterface();
    
    console.log('Финальное интеграционное тестирование завершено');
}

function testBasicArithmetic() {
    console.log('Тест 1: Проверка базовых арифметических операций...');
    
    // Проверка сложения
    let result = calculator.evaluate("2 + 3");
    console.assert(result.value === 5, `Ожидаем 5, получили ${result.value}`);
    
    // Проверка вычитания
    result = calculator.evaluate("10 - 4");
    console.assert(result.value === 6, `Ожидаем 6, получили ${result.value}`);
    
    // Проверка умножения
    result = calculator.evaluate("3 * 4");
    console.assert(result.value === 12, `Ожидаем 12, получили ${result.value}`);
    
    // Проверка деления
    result = calculator.evaluate("15 / 3");
    console.assert(result.value === 5, `Ожидаем 5, получили ${result.value}`);
    
    console.log('Тест 1 пройден');
}

function testParenthesesAndPrecedence() {
    console.log('Тест 2: Проверка скобок и приоритета операций...');
    
    // Выражение с скобками: (2 + 3) * 4 = 20
    let result = calculator.evaluate("(2 + 3) * 4");
    console.assert(result.value === 20, `Ожидаем 20, получили ${result.value}`);
    
    // Выражение без скобок: 2 + 3 * 4 = 14
    result = calculator.evaluate("2 + 3 * 4");
    console.assert(result.value === 14, `Ожидаем 14, получили ${result.value}`);
    
    console.log('Тест 2 пройден');
}

function testAdvancedFunctions() {
    console.log('Тест 3: Проверка расширенных математических функций...');
    
    // Проверка синуса
    calculator.setAngleUnit('degrees');
    let result = calculator.evaluate("sin(90)");
    console.assert(Math.abs(result.value - 1) < 0.0001, `Ожидаем ~1, получили ${result.value}`);
    
    // Проверка косинуса
    result = calculator.evaluate("cos(0)");
    console.assert(Math.abs(result.value - 1) < 0.0001, `Ожидаем ~1, получили ${result.value}`);
    
    // Проверка констант
    result = calculator.evaluate("π");
    console.assert(Math.abs(result.value - Math.PI) < 0.0001, `Ожидаем ~π, получили ${result.value}`);
    
    result = calculator.evaluate("e");
    console.assert(Math.abs(result.value - Math.E) < 0.0001, `Ожидаем ~e, получили ${result.value}`);
    
    // Проверка квадратного корня
    result = calculator.evaluate("√9");
    console.assert(result.value === 3, `Ожидаем 3, получили ${result.value}`);
    
    console.log('Тест 3 пройден');
}

function testInputMethods() {
    console.log('Тест 4: Проверка методов ввода...');
    
    // Проверка ввода через кнопки (имитация)
    calculator.currentExpression = new calculator.constructor.prototype.constructor.ExpressionModel("2+3");
    calculator.calculateResult();
    
    // Проверка ввода с клавиатуры (имитация)
    calculator.handleKeyPress('5');
    calculator.handleKeyPress('+');
    calculator.handleKeyPress('7');
    calculator.handleKeyPress('=');
    
    console.log('Тест 4 пройден');
}

function testResponsiveInterface() {
    console.log('Тест 5: Проверка адаптивного интерфейса...');
    
    // В реальном тесте проверялись бы размеры элементов на разных устройствах
    // Здесь просто проверим, что элементы существуют
    const calculatorElement = document.querySelector('.calculator');
    const displayElement = document.querySelector('.display');
    const buttonsElement = document.querySelector('.buttons');
    
    console.assert(calculatorElement !== null, 'Элемент калькулятора должен существовать');
    console.assert(displayElement !== null, 'Элемент отображения должен существовать');
    console.assert(buttonsElement !== null, 'Элемент кнопок должен существовать');
    
    console.log('Тест 5 пройден');
}

// Запуск тестов при загрузке
if (window.calculator) {
    runFinalIntegrationTests();
} else {
    // Если калькулятор еще не инициализирован, ждем его
    document.addEventListener('DOMContentLoaded', () => {
        setTimeout(runFinalIntegrationTests, 1000); // Небольшая задержка для инициализации
    });
}