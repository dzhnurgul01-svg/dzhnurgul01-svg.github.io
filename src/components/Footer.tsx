export function Footer() {
  return (
    <footer className="border-t border-[#EAEAEA] bg-white">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 text-sm text-[#555555]">
        <div>
          <span className="font-serif text-xl font-semibold text-[#111111]">Elvit</span>
          <span aria-hidden="true" className="mx-2.5 text-[#A3A3A3]">·</span>
          <span>Онлайн-галерея картин из войлока ручной работы</span>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs sm:text-sm">
          <a href="#collection" className="hover:text-[#111111] transition-colors">
            Каталог
          </a>
          <a href="#atelier" className="hover:text-[#111111] transition-colors">
            О галерее
          </a>
          <a href="#delivery" className="hover:text-[#111111] transition-colors">
            Доставка и примерка
          </a>
          <span className="text-[#737373] tabular-nums">© 2026 Elvit</span>
        </div>
      </div>
    </footer>
  );
}
