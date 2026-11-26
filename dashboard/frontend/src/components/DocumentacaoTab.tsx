import { useMemo, useState } from "react";
import { DOCUMENTATION_CATEGORIES, DOCUMENTATION_ITEMS } from "../config/documentation";

export function DocumentacaoTab() {
  const [selectedCategory, setSelectedCategory] = useState("Todos");

  const filteredItems = useMemo(() => {
    if (selectedCategory === "Todos") {
      return DOCUMENTATION_ITEMS;
    }
    return DOCUMENTATION_ITEMS.filter((item) => item.category === selectedCategory);
  }, [selectedCategory]);

  const openDocument = (driveUrl: string) => {
    if (driveUrl.startsWith("http")) {
      window.open(driveUrl, "_blank", "noopener,noreferrer");
      return;
    }
    window.alert("Link ainda não configurado. Preencha driveUrl em src/config/documentation.ts.");
  };

  return (
    <section className="chartCard">
      <h2>Documentação</h2>
      <p className="subtitle">Um card de exemplo. Os links reais entram em src/config/documentation.ts.</p>

      <div className="docFiltersRow">
        {DOCUMENTATION_CATEGORIES.map((category) => (
          <button
            key={category}
            className={`docFilterBtn ${selectedCategory === category ? "docFilterBtnActive" : ""}`}
            onClick={() => setSelectedCategory(category)}
            type="button"
          >
            {category}
          </button>
        ))}
      </div>

      <div className="docCardsGrid">
        {filteredItems.map((item) => (
          <article key={item.id} className="docCard">
            <div className="docCardIcon">{item.icon || "📄"}</div>
            <div className="docCardContent">
              <h3>{item.title}</h3>
              <p className="docCardDescription">{item.description}</p>
              <span className="docCardCategory">{item.category}</span>
              {item.subItems && item.subItems.length > 0 && (
                <div className="docSubitemsWrap">
                  <p className="docSubitemsTitle">Funcionalidades</p>
                  <div className="docSubitemsGrid">
                    {item.subItems.map((subItem) => (
                      <button
                        key={subItem.id}
                        className="docSubitemBtn"
                        type="button"
                        onClick={() => openDocument(subItem.driveUrl)}
                      >
                        {subItem.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
            {(!item.subItems || item.subItems.length === 0) && (
              <button className="docCardAction" type="button" onClick={() => openDocument(item.driveUrl)}>
                Abrir →
              </button>
            )}
          </article>
        ))}
      </div>

      {filteredItems.length === 0 && (
        <div className="systemEmpty">Nenhum documento nesta categoria. Inclua um item em documentation.ts.</div>
      )}
    </section>
  );
}
