// Модуль локализации
const Localization = {
    // Перевод сообщений об ошибке на русский язык
    translateError(errorMsg) {
        if (errorMsg.includes('Unexpected token')) {
            return 'Неверный синтаксис';
        } else if (errorMsg.includes('Division by zero')) {
            return 'Ошибка: деление на ноль';
        } else if (errorMsg.includes('Function') || errorMsg.includes('function')) {
            return 'Недопустимая операция';
        } else if (errorMsg.includes('out of range') || errorMsg.includes('domain')) {
            return 'Аргумент вне области определения';
        } else if (errorMsg.includes('Complex')) {
            return 'Результат - комплексное число';
        } else {
            return 'Ошибка в выражении';
        }
    }
};

// Модуль вычислений
const CalculationModule = {
    // Вычислить выражение
    evaluate(expression, angleUnit = 'degrees') {
        try {
            // Заменяем константы π и e на их соответствующие обозначения в math.js
            let processedExpression = expression
                .replace(/π/g, 'pi')
                .replace(/e/g, 'e');

            // Обработка тригонометрических функций в зависимости от единиц измерения
            if (angleUnit === 'degrees') {
                processedExpression = this.convertDegreesToRadians(processedExpression);
            }

            // Выполнить вычисление с помощью math.js
            const result = math.evaluate(processedExpression);

            // Округлить результат до 10 знаков после запятой
            const roundedResult = math.round(result, 10);

            return {
                value: roundedResult,
                isError: false,
                errorMessage: null
            };
        } catch (error) {
            // Обработка ошибок с преобразованием на русский язык
            return {
                value: null,
                isError: true,
                errorMessage: Localization.translateError(error.message)
            };
        }
    },

    // Преобразование углов из градусов в радианы для тригонометрических функций
    convertDegreesToRadians(expression) {
        // Заменяем sin(x) на sin(x * pi / 180), cos(x) на cos(x * pi / 180) и т.д.
        return expression
            .replace(/\bsin\s*\(([^)]+)\)/g, (match, arg) => `sin(${arg} * pi / 180)`)
            .replace(/\bcos\s*\(([^)]+)\)/g, (match, arg) => `cos(${arg} * pi / 180)`)
            .replace(/\btan\s*\(([^)]+)\)/g, (match, arg) => `tan(${arg} * pi / 180)`)
            .replace(/\bsec\s*\(([^)]+)\)/g, (match, arg) => `sec(${arg} * pi / 180)`)
            .replace(/\bcsc\s*\(([^)]+)\)/g, (match, arg) => `csc(${arg} * pi / 180)`)
            .replace(/\bcot\s*\(([^)]+)\)/g, (match, arg) => `cot(${arg} * pi / 180)`);
    },

    // Обработка других функций, которые зависят от единиц измерения
    convertInverseTrigDegreesToRadians(expression) {
        // Заменяем asin(x) на asin(x) в радианах, затем преобразуем результат
        return expression
            .replace(/\basin\s*\(([^)]+)\)/g, (match, arg) => `(asin(${arg}) * 180 / pi)`)
            .replace(/\bacos\s*\(([^)]+)\)/g, (match, arg) => `(acos(${arg}) * 180 / pi)`)
            .replace(/\batan\s*\(([^)]+)\)/g, (match, arg) => `(atan(${arg}) * 180 / pi)`);
    }
};

// Дополнительный модуль для расширенных функций
const AdvancedCalculationModule = {
    // Обработка расширенных математических функций
    processExpression(expression, angleUnit = 'degrees') {
        let processedExpression = expression;

        // Заменяем константы π и e на их соответствующие обозначения в math.js
        processedExpression = processedExpression
            .replace(/π/g, 'pi')
            .replace(/e/g, 'e');

        // Обработка тригонометрических и обратных тригонометрических функций в зависимости от единиц измерения
        if (angleUnit === 'degrees') {
            // Обработка прямых тригонометрических функций
            processedExpression = CalculationModule.convertDegreesToRadians(processedExpression);
            // Обработка обратных тригонометрических функций
            processedExpression = CalculationModule.convertInverseTrigDegreesToRadians(processedExpression);
        }

        // Обработка других функций
        processedExpression = processedExpression
            // Возведение в степень (остается как есть, так как ^ поддерживается в math.js)
            .replace(/\^/g, '^')
            // Квадратный корень
            .replace(/√\s*\(?/g, 'sqrt(')
            // Логарифмы
            .replace(/log\s*\(?/g, 'log10(')  // log по умолчанию считаем как десятичный
            .replace(/ln\s*\(?/g, 'log(');    // ln - натуральный логарифм

        return processedExpression;
    },

    // Вычислить выражение с расширенными функциями
    evaluate(expression, angleUnit = 'degrees') {
        try {
            // Обработка выражения с учетом всех функций
            const processedExpression = this.processExpression(expression, angleUnit);

            // Выполнить вычисление с помощью math.js
            const result = math.evaluate(processedExpression);

            // Округлить результат до 10 знаков после запятой
            const roundedResult = math.round(result, 10);

            return {
                value: roundedResult,
                isError: false,
                errorMessage: null
            };
        } catch (error) {
            // Обработка ошибок с преобразованием на русский язык
            return {
                value: null,
                isError: true,
                errorMessage: Localization.translateError(error.message)
            };
        }
    }
};

// Модель математического выражения
class ExpressionModel {
    constructor(expressionStr = '') {
        this.expression = expressionStr;
        this.isValid = this.validateExpression();
    }

    validateExpression() {
        // Проверяем, что выражение не пустое и не превышает 1000 символов
        if (!this.expression || this.expression.length > 1000) {
            return false;
        }

        // Проверяем синтаксическую корректность (упрощенная проверка)
        const bracketCount = (this.expression.match(/\(/g) || []).length - (this.expression.match(/\)/g) || []).length;
        return bracketCount === 0;
    }
}

// Модель результата вычисления
class ResultModel {
    constructor(value = null, isError = false, errorMessage = null, timestamp = new Date()) {
        this.value = value;
        this.isError = isError;
        this.errorMessage = errorMessage;
        this.timestamp = timestamp;
    }
}

// Модель настроек калькулятора
class SettingsModel {
    constructor(angleUnit = 'degrees', precision = 10) {
        this.angleUnit = angleUnit; // 'radians' или 'degrees'
        this.precision = precision; // количество знаков после запятой (0-15)
    }

    validate() {
        return (this.angleUnit === 'radians' || this.angleUnit === 'degrees') &&
               (this.precision >= 0 && this.precision <= 15);
    }
}

class Calculator {
    constructor() {
        this.settings = new SettingsModel();
        this.currentExpression = new ExpressionModel();
        this.result = new ResultModel();
        
        console.log('Конструктор Calculator вызван');
    }

    // Отдельный метод для инициализации, который будет вызван после загрузки DOM
    init() {
        console.log('init метод Calculator вызван');
        this.initializeEventListeners();
    }

    // Установить единицы измерения углов
    setAngleUnit(unit) {
        if (unit === 'degrees' || unit === 'radians') {
            this.settings.angleUnit = unit;
        }
    }

    // Получить текущие настройки
    getSettings() {
        return {
            angleUnit: this.settings.angleUnit,
            precision: this.settings.precision
        };
    }

    // Вычислить выражение
    evaluate(expression, options = {}) {
        try {
            const angleUnit = options.angleUnit || this.settings.angleUnit;
            if (!expression) {
                return {
                    value: null,
                    isError: true,
                    errorMessage: Localization.translateError('Пустое выражение')
                };
            }

            return AdvancedCalculationModule.evaluate(expression, angleUnit);
        } catch (error) {
            return {
                value: null,
                isError: true,
                errorMessage: Localization.translateError(error.message || 'Неизвестная ошибка')
            };
        }
    }

    // Инициализация обработчиков событий
    initializeEventListeners() {
        console.log('initializeEventListeners вызван');
        
        // Обработка нажатий клавиш на клавиатуре
        document.addEventListener('keydown', (event) => {
            console.log('Клавиша нажата:', event.key);
            this.handleKeyPress(event.key);
        });

        // Обработка нажатий на кнопки калькулятора
        const buttons = document.querySelectorAll('.buttons button');
        console.log('Найдено кнопок:', buttons.length);
        buttons.forEach((button, index) => {
            console.log(`Устанавливаю обработчик для кнопки ${index}:`, button.textContent);
            button.addEventListener('click', () => {
                const value = button.getAttribute('data-value');
                console.log(`Кнопка нажата, значение: ${value}`, button);
                this.handleButtonClick(value);
            });
        });

        // Обработка изменения единиц измерения углов
        const angleUnitSelect = document.getElementById('angle-unit');
        if (angleUnitSelect) {
            console.log('Найден элемент выбора единиц измерения');
            angleUnitSelect.addEventListener('change', (event) => {
                console.log('Изменены единицы измерения на:', event.target.value);
                this.setAngleUnit(event.target.value);
            });
        }
    }

    // Обработка нажатия клавиши
    handleKeyPress(key) {
        console.log('handleKeyPress вызван с клавишей:', key);
        
        let value = key;

        // Преобразование клавиш в соответствующие значения
        switch(key) {
            case 'Enter':
            case '=':
                value = '=';
                break;
            case 'Escape':
            case 'c':
            case 'C':
                value = 'C';
                break;
            case 'Backspace':
                value = '←';
                break;
            case '+':
            case '-':
            case '*':
            case '/':
            case '.':
            case '0':
            case '1':
            case '2':
            case '3':
            case '4':
            case '5':
            case '6':
            case '7':
            case '8':
            case '9':
                // Значение остается без изменений
                break;
            case '(':
            case ')':
            case '^':
                // Значение остается без изменений
                break;
            default:
                // Если клавиша не соответствует операциям калькулятора, игнорируем
                console.log('Клавиша не поддерживается:', key);
                return;
        }

        console.log('Передаю значение в handleButtonClick:', value);
        this.handleButtonClick(value);
    }

    // Обработка нажатия на кнопку
    handleButtonClick(value) {
        console.log('handleButtonClick вызван с значением:', value);

        const expressionInput = document.getElementById('expression');
        console.log('Элемент ввода найден:', expressionInput);

        switch(value) {
            case '=':
                console.log('Вычисление результата...');
                this.calculateResult();
                break;
            case 'C':
                // Очистить всё
                console.log('Очистка всего выражения');
                this.currentExpression = new ExpressionModel();
                if (expressionInput) {
                    expressionInput.value = '';
                    console.log('Поле ввода очищено');
                }
                const resultElement = document.getElementById('result');
                if (resultElement) resultElement.textContent = '';
                break;
            case 'CE':
                // Очистить ввод
                console.log('Очистка ввода');
                this.currentExpression = new ExpressionModel('');
                if (expressionInput) {
                    expressionInput.value = '';
                    console.log('Поле ввода очищено');
                }
                break;
            case '←':
                // Удалить последний символ
                console.log('Удаление последнего символа');
                this.currentExpression.expression = this.currentExpression.expression.slice(0, -1);
                if (expressionInput) {
                    expressionInput.value = this.currentExpression.expression;
                    console.log('Обновлено поле ввода:', this.currentExpression.expression);
                }
                break;
            case '±':
                // Смена знака
                console.log('Смена знака');
                if (this.currentExpression.expression) {
                    if (this.currentExpression.expression.charAt(0) === '-') {
                        this.currentExpression.expression = this.currentExpression.expression.substring(1);
                    } else {
                        this.currentExpression.expression = '-' + this.currentExpression.expression;
                    }
                    if (expressionInput) {
                        expressionInput.value = this.currentExpression.expression;
                        console.log('Обновлено поле ввода со сменой знака:', this.currentExpression.expression);
                    }
                }
                break;
            default:
                // Добавить значение к выражению
                console.log('Добавление значения к выражению:', value);
                this.currentExpression.expression += value;
                if (expressionInput) {
                    expressionInput.value = this.currentExpression.expression;
                    console.log('Обновлено поле ввода:', this.currentExpression.expression);
                }
                // Обновляем модель выражения
                this.currentExpression = new ExpressionModel(this.currentExpression.expression);
                console.log('Модель выражения обновлена');
        }
    }

    // Вычисление результата
    calculateResult() {
        const expression = this.currentExpression.expression;
        if (!expression) return;

        const calcResult = this.evaluate(expression, { angleUnit: this.settings.angleUnit });

        const resultElement = document.getElementById('result');
        if (resultElement) {
            if (calcResult.isError) {
                resultElement.textContent = calcResult.errorMessage;
            } else {
                resultElement.textContent = calcResult.value;
            }
        }
    }
}

// Модуль обработки ошибок
const ErrorHandlingModule = {
    // Обработка и форматирование ошибок
    handleError(error, context = '') {
        console.error(`Ошибка в ${context}:`, error);

        // Возвращаем стандартное сообщение об ошибке
        return {
            isError: true,
            message: Localization.translateError(error.message || error.toString())
        };
    }
};

// Экспортируем в глобальную область для использования в HTML
window.Calculator = Calculator;
window.CalculationModule = CalculationModule;
window.Localization = Localization;
window.ErrorHandlingModule = ErrorHandlingModule;

// Инициализация калькулятора при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOMContentLoaded сработал');
    const calculator = new Calculator();
    console.log('Создан объект калькулятора');
    calculator.init(); // Вызов метода инициализации после загрузки DOM
    console.log('Калькулятор инициализирован');

    // Экспортируем в глобальную область для использования в HTML
    window.calculator = calculator;

    console.log('Калькулятор экспортирован в глобальную область');
});