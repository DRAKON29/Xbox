# frozen_string_literal: true

# Класс для вычислений (реализация логики вычислений)
class CalculatorEngine
  def initialize
    @functions = {
      'sin' => ->(x) { Math.sin(x) },
      'cos' => ->(x) { Math.cos(x) },
      'tan' => ->(x) { Math.tan(x) },
      'asin' => ->(x) { 
        raise ArgumentError, 'asin определена только для значений от -1 до 1' if x < -1 || x > 1
        Math.asin(x) 
      },
      'acos' => ->(x) { 
        raise ArgumentError, 'acos определена только для значений от -1 до 1' if x < -1 || x > 1
        Math.acos(x) 
      },
      'atan' => ->(x) { Math.atan(x) },
      'sqrt' => ->(x) { 
        raise ArgumentError, 'Невозможно извлечь квадратный корень из отрицательного числа' if x < 0
        Math.sqrt(x) 
      },
      'ln' => ->(x) { 
        raise ArgumentError, 'ln определена только для положительных чисел' if x <= 0
        Math.log(x) 
      },
      'log' => ->(x) { 
        raise ArgumentError, 'log определена только для положительных чисел' if x <= 0
        Math.log10(x) 
      },
      'pow' => ->(x, y) { Math.pow(x, y) },
      'abs' => ->(x) { Math.abs(x) },
      'factorial' => method(:factorial)
    }
  end

  # Вычисление факториала
  def factorial(n)
    n = n.to_f
    if n < 0 || n != n.to_i
      raise ArgumentError, 'Факториал определен только для неотрицательных целых чисел'
    end
    if n > 170
      raise ArgumentError, 'Факториал слишком велик'
    end
    
    result = 1
    (2..n.to_i).each { |i| result *= i }
    result
  end

  # Обработка выражения
  def evaluate(expression)
    begin
      # Проверка на пустое выражение
      if expression.nil? || expression.strip.empty?
        raise ArgumentError, 'Пустое выражение'
      end

      # Замена констант
      expression = expression.gsub(/π/, Math::PI.to_s)
      expression = expression.gsub(/e/, Math::E.to_s)

      # Замена функций на внутренние обозначения
      @functions.each_key do |func_name|
        # Замена функций в формате func_name(аргумент)
        expression = expression.gsub(/#{Regexp.escape(func_name)}\(/, "#{func_name}_fn(")
      end

      # Замена операторов
      expression = expression.gsub(/×/, '*')
      expression = expression.gsub(/÷/, '/')

      # Вычисление выражения
      result = evaluate_expression(expression)
      result
    rescue ArgumentError => e
      raise ArgumentError, e.message
    rescue StandardError => e
      raise StandardError, "Ошибка вычисления: #{e.message}"
    end
  end

  private

  # Рекурсивное вычисление выражения с учетом скобок
  def evaluate_expression(expr)
    # Удаляем пробелы
    expr = expr.strip

    # Проверка на скобки
    bracket_count = 0
    expr.each_char do |char|
      if char == '('
        bracket_count += 1
      elsif char == ')'
        bracket_count -= 1
        if bracket_count < 0
          raise ArgumentError, 'Неверное расположение скобок'
        end
      end
    end
    
    if bracket_count != 0
      raise ArgumentError, 'Несбалансированные скобки'
    end

    # Решаем скобки
    while expr.include?('(')
      close_index = expr.index(')')
      sub_expr = expr[0..close_index-1]
      open_index = sub_expr.rindex('(')

      inner_expr = expr[open_index+1..close_index-1]
      inner_result = calculate_simple_expression(inner_expr)

      expr = expr[0...open_index] + inner_result.to_s + expr[close_index+1..-1]
    end

    calculate_simple_expression(expr)
  end

  # Вычисление простого выражения без скобок
 def calculate_simple_expression(expr)
    # Проверка на константы
    if expr == Math::PI.to_s
      return Math::PI
    elsif expr == Math::E.to_s
      return Math::E
    end

    # Проверка на функции
    @functions.each do |func_name, func|
      # Регулярное выражение для поиска вызова функции
      regex = /^#{func_name}_fn\((.+)\)$/
      match = expr.match(regex)
      if match
        begin
          args_str = match[1]
          
          # Обработка аргументов функции
          if func_name == 'pow'
            # Для степени нужно обработать два аргумента
            args = parse_args(args_str, 2)
            arg1 = evaluate_expression(args[0])
            arg2 = evaluate_expression(args[1])
            return func.call(arg1, arg2)
          else
            # Для других функций один аргумент
            arg = evaluate_expression(args_str)
            return func.call(arg)
          end
        rescue ArgumentError => e
          raise ArgumentError, "Неверный аргумент для #{func_name}: #{e.message}"
        end
      end
    end

    # Вычисление простого арифметического выражения
    calculate_arithmetic(expr)
  end

  # Парсинг аргументов для функций с несколькими параметрами
 def parse_args(args_str, expected_count)
    # Простая реализация для двух аргументов (например, для степени)
    args = []
    depth = 0
    start = 0
    
    (0...args_str.length).each do |i|
      char = args_str[i]
      if char == '('
        depth += 1
      elsif char == ')'
        depth -= 1
      elsif char == ',' && depth == 0
        args << args_str[start...i].strip
        start = i + 1
      end
    end
    
    args << args_str[start..-1].strip
    
    # Если количество аргументов не совпадает с ожидаемым, это ошибка
    if args.length != expected_count
      raise ArgumentError, "Ожидается #{expected_count} аргументов, получено #{args.length}"
    end
    
    args
  end

  # Вычисление арифметического выражения
  def calculate_arithmetic(expr)
    # Замена процентов
    expr = expr.gsub(/(\d+(?:\.\d+)?)%/){ |match| (Float($1) / 100).to_s }

    # Проверка на безопасность выражения
    unless expr.match?(/^[\d+\-*.()\sπe]+$/)
      raise ArgumentError, 'Недопустимые символы в выражении'
    end

    # Замена констант на их числовые значения
    processed_expr = expr.gsub(/π/, Math::PI.to_s)
    processed_expr = processed_expr.gsub(/e/, Math::E.to_s)

    # Безопасное вычисление с использованием eval в защищенном окружении
    begin
      # Проверяем, что выражение не содержит недопустимых элементов
      unless processed_expr.match?(/^[\d+\-*.()\s.]+$/)
        raise ArgumentError, 'Недопустимые символы в выражении после обработки'
      end
      
      # Выполняем вычисление
      result = eval(processed_expr)
      
      # Проверяем результат на допустимость
      if result.infinite?
        raise ArgumentError, 'Результат вычисления - бесконечность'
      elsif result.respond_to?(:nan?) && result.nan?
        raise ArgumentError, 'Результат вычисления - не число (NaN)'
      end
      
      result
    rescue SyntaxError => e
      raise ArgumentError, "Ошибка синтаксиса в выражении: #{e.message}"
    rescue ZeroDivisionError
      raise ArgumentError, 'Деление на ноль'
    rescue StandardError => e
      raise ArgumentError, "Ошибка при вычислении: #{e.message}"
    end
  end
end