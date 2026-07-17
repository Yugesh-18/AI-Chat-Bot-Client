import "./Hero.css";

const BAR_HEIGHTS = [40, 70, 100, 65, 90, 50, 80, 45, 95, 60];

export default function Hero({ onOpen, isOpen }) {
  return (
    <main className="hero">
      <div className="hero__frequency" aria-hidden="true">
        97.3 FM · DISPATCH
      </div>

      <h1 className="hero__title">
        Something's on
        <br />
        the line.
      </h1>

      <p className="hero__subtitle">
        A live channel to an AI assistant. Type it, or key the mic and say it.
      </p>

      <button
        className="hero__console"
        onClick={onOpen}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
      >
        <div className="hero__console-meter" aria-hidden="true">
          {BAR_HEIGHTS.map((h, i) => (
            <span
              key={i}
              className="hero__console-bar"
              style={{ "--h": `${h}%`, "--i": i }}
            />
          ))}
        </div>

        <div className="hero__console-label">
          <span className="hero__console-light" aria-hidden="true" />
          Talk to the AI Assistant
        </div>

        <span className="hero__console-hint">click to open channel</span>
      </button>

      <p className="hero__footnote">
        Voice input works best in Chrome or Edge. Replies can be read aloud.
      </p>
    </main>
  );
}
