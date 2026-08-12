import { CardGenerator } from "@/features/card-generator/components/card-generator";
import { EVENT_YEAR } from "@/utils/constants";
import { TEXT } from "@/utils/texts";

export default function Home() {
  return (
    <>
      <header className="site-header" id="top">
        <div className="studio-mark" aria-label="2:47 PM Studio">
          <strong>2:47 PM</strong>
          <span>STUDIO</span>
        </div>
        <div className="event-mark">
          <span>HACKER HOUSE</span>
          <strong>GOA {EVENT_YEAR}</strong>
        </div>
        <span className="header-hashtag">{TEXT.footer.hashtag}</span>
      </header>

      <main>
        <section className="intro-scene">
          <div className="hero">
            <div className="hero-copy">
              <p className="eyebrow">{TEXT.header.eyebrow}</p>
              <h1>
                {TEXT.header.titleTop}
                <span>{TEXT.header.titleAccent}</span>
              </h1>
              <p className="hero-description">{TEXT.header.description}</p>
            </div>
            <div className="hero-stamp" aria-hidden="true">
              <span>GOA</span>
              <strong>’26</strong>
              <small>BUILD · SHIP · REPEAT</small>
            </div>
          </div>
        </section>

        <CardGenerator />
      </main>

      <footer className="site-footer">
        <span>{TEXT.footer.event}</span>
        <strong>{TEXT.footer.hashtag}</strong>
        <span>{TEXT.footer.studio}</span>
      </footer>
    </>
  );
}
