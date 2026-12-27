"use client";

export default function PanelHatasi() {
  return (
    <main className="yn-giris"><div className="yn-kutu"><h1>Panel açılamadı</h1><p>Beklenmeyen bir hata oluştu. Sayfayı yenileyince panel yeniden açılır, süren tarama kaybolur.</p><button type="button" className="dugme" style={{ marginTop: 20 }} onClick={() => location.reload()}>Sayfayı yenileyin</button></div></main>
  );
}
