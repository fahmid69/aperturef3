"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowUpRight, Camera, ChevronLeft, ChevronRight, X } from "lucide-react";

function prettyDate(value) {
  if (!value) return "DATE UNKNOWN";
  return new Intl.DateTimeFormat("en", {
    day: "2-digit", month: "short", year: "numeric"
  }).format(new Date(value)).toUpperCase();
}

export default function Home() {
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const [year, setYear] = useState("ALL");
  const [lastUpdated, setLastUpdated] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/photos")
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.error || "Could not load the photo archive.");
        return data;
      })
      .then((data) => {
        if (!active) return;
        setPhotos(data.photos || []);
        setLastUpdated(data.refreshedAt || "");
      })
      .catch((e) => active && setError(e.message))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  const years = useMemo(() => {
    return [...new Set(photos.map(p => p.createdTime ? new Date(p.createdTime).getFullYear() : null).filter(Boolean))]
      .sort((a, b) => b - a);
  }, [photos]);

  const visible = useMemo(() => {
    const list = year === "ALL" ? photos : photos.filter(p => new Date(p.createdTime).getFullYear() === Number(year));
    return [...list].sort((a, b) => new Date(b.createdTime || 0) - new Date(a.createdTime || 0));
  }, [photos, year]);

  function movePhoto(direction) {
    if (selected === null) return;
    const index = visible.findIndex(p => p.id === selected.id);
    const next = visible[index + direction];
    if (next) setSelected(next);
  }

  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") setSelected(null);
      if (e.key === "ArrowRight") movePhoto(1);
      if (e.key === "ArrowLeft") movePhoto(-1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <main>
      <div className="topline">
        <span><Camera size={13}/> INDEPENDENT PHOTOGRAPHY ARCHIVE</span>
        <span>EST. MMXXVI <i>·</i> VOL. 01</span>
      </div>

      <header className="hero">
        <div className="hero-copy">
          <p className="eyebrow">A PERSONAL COLLECTION OF VISUAL STORIES</p>
          <h1>APERTURE <em>f/3</em></h1>
          <div className="hero-bottom">
            <p className="intro">A collection of moments,<br/>frozen in time.</p>
            <p className="hero-note">LIGHT / TIME / MEMORY<br/>DHAKA, BANGLADESH</p>
          </div>
        </div>
        <div className="hero-stamp" aria-hidden="true">
          <span>35 MM</span><strong>ƒ</strong><span>ANALOGUE SOUL</span>
        </div>
      </header>

      <section className="archive-head">
        <div>
          <p className="eyebrow">THE ARCHIVE</p>
          <h2>Selected frames <span>({visible.length})</span></h2>
        </div>
        <div className="archive-controls">
          <label htmlFor="year">BROWSE BY YEAR</label>
          <select id="year" value={year} onChange={e => setYear(e.target.value)}>
            <option value="ALL">ALL YEARS</option>
            {years.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </section>

      {loading && <div className="notice">Developing the film… loading photographs.</div>}
      {error && <div className="notice error"><strong>Archive connection needs attention.</strong><br/>{error}<br/><small>Check the setup instructions in README.md.</small></div>}
      {!loading && !error && visible.length === 0 && (
        <div className="notice">No photographs found in this folder yet. Add image files to Google Drive and refresh the page.</div>
      )}

      {!loading && !error && visible.length > 0 && (
        <section className="masonry" aria-label="Photography gallery">
          {visible.map((photo, index) => (
            <button className="photo-card" key={photo.id} onClick={() => setSelected(photo)} aria-label={`View ${photo.name}`}>
              <div className="photo-frame">
                <img src={photo.thumbnail} alt={photo.name} loading={index < 6 ? "eager" : "lazy"} />
                <span className="frame-index">{String(index + 1).padStart(3, "0")}</span>
                <span className="view-mark"><ArrowUpRight size={18}/></span>
              </div>
              <div className="photo-meta">
                <span>{prettyDate(photo.createdTime)}</span>
                <span>{photo.name}</span>
              </div>
            </button>
          ))}
        </section>
      )}

      <footer>
        <div className="footer-brand">APERTURE <em>f/3</em></div>
        <p>EVERY FRAME HAS A STORY.</p>
        <div className="footer-right">
          <span>{photos.length} FRAMES IN THE ARCHIVE</span>
          <span>{lastUpdated ? `SYNCED ${prettyDate(lastUpdated)}` : "GOOGLE DRIVE ARCHIVE"}</span>
        </div>
      </footer>

      {selected && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label="Photograph viewer" onClick={() => setSelected(null)}>
          <button className="lightbox-close" onClick={() => setSelected(null)} aria-label="Close"><X/></button>
          <button className="lightbox-prev" onClick={e => { e.stopPropagation(); movePhoto(-1); }} aria-label="Previous photograph"><ChevronLeft/></button>
          <div className="lightbox-content" onClick={e => e.stopPropagation()}>
            <img src={selected.original} alt={selected.name}/>
            <div className="lightbox-caption">
              <span>{selected.name}</span>
              <span>{prettyDate(selected.createdTime)}</span>
              <a href={selected.driveUrl} target="_blank" rel="noreferrer">OPEN IN DRIVE <ArrowUpRight size={13}/></a>
            </div>
          </div>
          <button className="lightbox-next" onClick={e => { e.stopPropagation(); movePhoto(1); }} aria-label="Next photograph"><ChevronRight/></button>
        </div>
      )}
    </main>
  );
}
