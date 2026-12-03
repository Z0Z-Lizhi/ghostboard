// ASCII-art site banner (ANSI Shadow style). Decorative only; the text title lives in the status bar.
// Each character sits in its own 1ch cell, so the art stays aligned even when the block/box glyphs
// fall back to a CJK font that draws them full-width.
const ART = ` ██████╗ ██╗  ██╗ ██████╗ ███████╗████████╗██████╗  ██████╗  █████╗ ██████╗ ██████╗ 
██╔════╝ ██║  ██║██╔═══██╗██╔════╝╚══██╔══╝██╔══██╗██╔═══██╗██╔══██╗██╔══██╗██╔══██╗
██║  ███╗███████║██║   ██║███████╗   ██║   ██████╔╝██║   ██║███████║██████╔╝██║  ██║
██║   ██║██╔══██║██║   ██║╚════██║   ██║   ██╔══██╗██║   ██║██╔══██║██╔══██╗██║  ██║
╚██████╔╝██║  ██║╚██████╔╝███████║   ██║   ██████╔╝╚██████╔╝██║  ██║██║  ██║██████╔╝
 ╚═════╝ ╚═╝  ╚═╝ ╚═════╝ ╚══════╝   ╚═╝   ╚═════╝  ╚═════╝ ╚═╝  ╚═╝╚═╝  ╚═╝╚═════╝ `;

const ROWS = ART.split("\n");

export default function Banner() {
  return (
    <div className="banner" aria-hidden>
      <div className="banner-art">
        {ROWS.map((row, r) => (
          <div key={r} className="banner-row">
            {Array.from(row).map((c, i) => (
              <span key={i} className="cell">
                {c === " " ? "\u00a0" : c}
              </span>
            ))}
          </div>
        ))}
      </div>
      <p className="banner-compact">▓▒░ GHOSTBOARD ░▒▓</p>
      <p className="banner-sub">· 清宜大学校园公告板 · QINGYI CAMPUS BBS · RESURRECTED 2026 ·</p>
    </div>
  );
}
