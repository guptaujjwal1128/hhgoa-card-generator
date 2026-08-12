import { CardGenerator } from "@/features/card-generator/components/card-generator";
import { EVENT_YEAR } from "@/utils/constants";
import { SOCIAL_PROFILES } from "@/utils/social-profiles";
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
        <span className="site-footer__event">{TEXT.footer.event}</span>
        <strong className="site-footer__hashtag">{TEXT.footer.hashtag}</strong>
        <nav className="social-profiles" aria-label={TEXT.footer.socialLabel}>
          <div className="social-profiles__links">
            {SOCIAL_PROFILES.map((profile) =>
              profile.href ? (
                <a
                  href={profile.href}
                  key={profile.label}
                  target="_blank"
                  rel="noreferrer"
                >
                  {profile.label}
                  <span aria-hidden="true">↗</span>
                </a>
              ) : (
                <span className="social-profile--pending" key={profile.label}>
                  {profile.label}
                </span>
              ),
            )}
          </div>
        </nav>
      </footer>
    </>
  );
}
