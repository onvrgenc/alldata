"use client";

import Logo from "./Logo";

/* İlk açılış ekranı. Oturumda bir kez görünür, dokununca geçilir. Dünyayı Dunya.tsx çizer. */
export default function Acilis() {
  return (
    <div className="acilis" onClick={() => { delete document.documentElement.dataset.acilis; }}>
      <Logo />
      <span className="acilis-cizgi" aria-hidden="true" />
      <button type="button">Geç</button>
    </div>
  );
}
