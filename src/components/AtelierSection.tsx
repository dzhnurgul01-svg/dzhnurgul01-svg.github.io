export function AtelierSection() {
  return (
    <section
      id="atelier"
      className="border-t border-[#EAEAEA] bg-[#FAFAFA]"
    >
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-16 sm:py-24">
        <div className="max-w-2xl">
          <p className="text-xs uppercase tracking-[0.1em] text-[#666666]">
            Стандарты галереи Elvit
          </p>
          <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-medium text-[#111111]">
            Почему коллекционеры выбирают Elvit
          </h2>
          <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#555555]">
            Войлочная картина меняет акустику и настроение пространства: она поглощает лишнее эхо,
            мягко реагирует на вечерний свет и хранит тепло ручной работы. Каждое полотно
            создаётся без тиража в одном экземпляре.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10">
          <div className="pt-5 border-t border-[#DCDCDC]">
            <div className="text-xs font-medium text-[#737373] tabular-nums">01</div>
            <h3 className="mt-2 font-serif text-2xl font-medium text-[#111111]">
              Подлинность 1/1
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#555555]">
              Все произведения существуют в единственном экземпляре, имеют авторскую подпись на
              обороте и сопровождаются паспортом подлинности с описанием сырья.
            </p>
          </div>

          <div className="pt-5 border-t border-[#DCDCDC]">
            <div className="text-xs font-medium text-[#737373] tabular-nums">02</div>
            <h3 className="mt-2 font-serif text-2xl font-medium text-[#111111]">
              Отборная шерсть и шёлк
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#555555]">
              Тонкорунный новозеландский меринос (16–18 мкм), альпака и волокна натурального
              тутового шёлка выкладываются послойно в течение 24–64 часов ручной работы.
            </p>
          </div>

          <div id="delivery" className="pt-5 border-t border-[#DCDCDC]">
            <div className="text-xs font-medium text-[#737373] tabular-nums">03</div>
            <h3 className="mt-2 font-serif text-2xl font-medium text-[#111111]">
              14 дней на примерку дома
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#555555]">
              Оформляем картины в массив дуба, ясеня или ореха. Доставляем в жёстком защитном
              коробе и предоставляем 14 дней для спокойной примерки в вашем интерьере.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
