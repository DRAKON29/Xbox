require 'sinatra'
require 'securerandom'
require 'json'

# Хранилище для сокращенных ссылок (в реальном приложении используйте базу данных)
$link_storage = {}

# Генерация короткого кода
def generate_short_code
  loop do
    code = SecureRandom.alphanumeric(6)
    return code unless $link_storage.key?(code)
  end
end

# Главная страница
get '/' do
  erb :index
end

# Обработка сокращения ссылки
post '/shorten' do
 original_url = params[:url]
  
  # Добавляем http:// если нет протокола
  unless original_url.start_with?('http://', 'https://')
    original_url = 'http://' + original_url
  end
  
  # Проверка на валидность URL после добавления протокола
  if original_url.nil? || !original_url.match(/\A#{URI::DEFAULT_PARSER.make_regexp}\z/)
    status 400
    return { error: 'Invalid URL' }.to_json
  end
  
  short_code = generate_short_code
  $link_storage[short_code] = original_url
  
  { short_url: "#{request.base_url}/#{short_code}" }.to_json
end

# Перенаправление по короткому коду
get '/:code' do
  short_code = params[:code]
  
  if $link_storage.key?(short_code)
    redirect $link_storage[short_code]
  else
    status 404
    'URL not found'
  end
end