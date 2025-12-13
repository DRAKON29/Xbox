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