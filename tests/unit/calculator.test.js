// Базовые юнит-тесты для математических функций

function runUnitTests() {
    console.log('Запуск юнит-тестов для математических функций...');
    
    // Тестирование модуля вычислений
    testCalculationModule();
    
    // Тестирование модуля локализации
    testLocalizationModule();
    
    // Тестирование моделей данных
    testDataModels();
    
    console.log('Юнит-тесты завершены');
}

function testCalculationModule() {
    console.log('Тестирование модуля вычислений...');
    
    // Тест простого сложения
    let result = CalculationModule.evaluate("2 + 3", "degrees");
    console.assert(!result.isError && result.value === 5, `Сложение: ожидалось 5, получено ${result.value}`);
    
    // Тест тригонометрической функции
    result = CalculationModule.evaluate("sin(90)", "degrees");
    console.assert(!result.isError && Math.abs(result.value - 1) < 0.0001, `Тригонометрия: ожидалось ~1, получено ${result.value}`);
    
    // Тест ошибки деления на ноль
    result = CalculationModule.evaluate("5 / 0", "degrees");
    console.assert(result.isError, "Деление на ноль: ожидалась ошибка");
    
    console.log('Модуль вычислений: успешно');
}

function testLocalizationModule() {
    console.log('Тестирование модуля локализации...');
    
    // Тест перевода сообщения об ошибке
    const translated = Localization.translateError("Division by zero");
    console.assert(translated === "Ошибка: деление на ноль", `Локализация: ожидалось "Ошибка: деление на ноль", получено "${translated}"`);
    
    console.log('Модуль локализации: успешно');
}

function testDataModels() {
    console.log('Тестирование моделей данных...');
    
    // Тест модели выражения
    const exprModel = new ExpressionModel("2 + 3");
    console.assert(exprModel.isValid, "Модель выражения: валидное выражение должно быть действительным");
    
    const invalidExprModel = new ExpressionModel("2 + (3");
    console.assert(!invalidExprModel.isValid, "Модель выражения: невалидное выражение должно быть недействительным");
    
    // Тест модели результата
    const resultModel = new ResultModel(5, false, null);
    console.assert(resultModel.value === 5, `Модель результата: ожидалось значение 5, получено ${resultModel.value}`);
    
    // Тест модели настроек
    const settingsModel = new SettingsModel("radians", 5);
    console.assert(settingsModel.angleUnit === "radians", "Модель настроек: единицы измерения должны совпадать");
    console.assert(settingsModel.precision === 5, `Модель настроек: точность должна быть 5, получено ${settingsModel.precision}`);
    
    console.log('Модели данных: успешно');
}

// Запуск тестов
runUnitTests();