# Устанавливаем pnpm (если еще не установлен)
npm install -g pnpm

# Устанавливаем все зависимости через pnpm
pnpm install

# Запускаем проект в режиме разработки
pnpm run dev

# Проверяем TypeScript компиляцию
pnpm run type-check

# Проверяем линтинг
pnpm run lint

# Собираем проект для production
pnpm run build
