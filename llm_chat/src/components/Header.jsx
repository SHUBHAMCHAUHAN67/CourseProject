export default function Header() {
  return (
    <header className="app-header">
      <div className="app-header__title">
        <span className="app-header__mark" aria-hidden="true" />
        On-Device Assistant
      </div>
      <p className="app-header__tagline">
        An open-source language model, running entirely in this browser tab.
      </p>
    </header>
  );
}
