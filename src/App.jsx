import { useEffect, useMemo, useRef, useState } from 'react';

const PHOTO_EDITOR = 'assets/PORTFOLIO/PHOTO_EDITOR';
const PHOTO_EDIT_IMAGES = [
  `${PHOTO_EDITOR}/1.jpg`,
  `${PHOTO_EDITOR}/2.jpg`,
  `${PHOTO_EDITOR}/3.jpg`,
  `${PHOTO_EDITOR}/108.jpg`
];
const PHOTO_EDITS = PHOTO_EDIT_IMAGES.map((f) => ({ file: f }));
const slides = [
  {
    cat: 'Photography · 2024',
    title: 'Golden Hour\nSeries',
    file: '/assets/1.JPG',
    bg: 'linear-gradient(150deg,#0a0c12 0%,#1c2030 45%,#0d1420 100%)'
  },
  {
    cat: 'Graphic Design · 2024',
    title: 'Brand\nIdentity',
    file: '/assets/2.JPG',
    bg: 'linear-gradient(150deg,#080d08 0%,#101e14 45%,#08120c 100%)'
  },
  {
    cat: 'Photo Edit · 2023',
    title: 'Chromatic\nDrift',
    file: '/assets/3.heic',
    bg: 'linear-gradient(150deg,#080812 0%,#14142a 45%,#0a0a1e 100%)'
  }
];

const tabs = [
  { id: 'all', label: 'All' },
  { id: 'graphic-design', label: 'Graphics Designer' },
  { id: 'photography', label: 'Photographer' }
];

const projects = [
  {
    cat: 'photography',
    title: 'Dekaf - Changed Me',
    year: '2024',
    icon: '🌅',
    file: '/assets/PORTFOLIO/GFX/CHANGED_ME.jpg',
    credits: [
      { role: 'Photographer', name: 'Shmookeslawn' },
      { role: 'Photo Edit', name: 'Shmookeslawn' }
    ],
    bg: 'linear-gradient(135deg,#1a1008,#3d2a0f)'
  },
  {
    cat: 'photography',
    title: 'Urban Portraits',
    year: '2024',
    desc: 'Street portraiture series exploring identity and anonymity in dense urban environments. 35 subjects, 35 frames.',
    icon: '🎞️',
    file: '/assets/2.JPG',
    credits: [{ role: 'Photographer', name: 'Shmookeslawn' }],
    bg: 'linear-gradient(135deg,#0d0d14,#1a1a2e)'
  },
  {
    cat: 'photography',
    title: 'Still Life Studies',
    year: '2023',
    desc: 'Minimalist table-top compositions exploring texture, form, and the beauty of ordinary objects.',
    icon: '🌿',
    file: '/assets/landscape.MP4',
    credits: [{ role: 'Photographer', name: 'Shmookeslawn' }],
    bg: 'linear-gradient(135deg,#0a120a,#2d4a2d)'
  },
  // photo-edit items moved to PHOTO_EDITS
  {
    cat: 'filmmaker',
    title: 'Before the Rain',
    year: '2024',
    desc: 'A 12-minute short film about a woman returning to her childhood home after 20 years. Shot in one continuous take.',
    icon: '🎬',
    file: '/projects/before-the-rain.mp4',
    credits: [
      { role: 'Director', name: 'Shmookeslawn' },
      { role: 'Cinematographer', name: 'Shmookeslawn' }
    ],
    bg: 'linear-gradient(135deg,#080f1a,#1a3a5c)'
  },
  {
    cat: 'filmmaker',
    title: 'Market Days',
    year: '2023',
    desc: 'Documentary short following three vendors over a single market day. Observational cinema, no narration.',
    icon: '🎥',
    file: '/projects/market-days.mp4',
    credits: [
      { role: 'Director', name: 'Shmookeslawn' },
      { role: 'Editor', name: 'Shmookeslawn' }
    ],
    bg: 'linear-gradient(135deg,#1a0d08,#4a2a12)'
  },
  {
    cat: 'graphic-design',
    title: 'Typeface Study',
    year: '2024',
    desc: 'Experimental typography project exploring the expressive limits of letterform distortion and spatial tension.',
    icon: 'Aa',
    file: `${PHOTO_EDITOR}/4.jpg`,
    credits: [{ role: 'Designer', name: 'Shmookeslawn' }],
    bg: 'linear-gradient(135deg,#0d0808,#291818)'
  },
  {
    cat: 'graphic-design',
    title: 'Brand Identity',
    year: '2024',
    desc: 'Complete visual identity for a Lagos-based record label — logo, color system, typographic hierarchy, and collateral.',
    icon: '◈',
    file: '/projects/brand-identity.jpg',
    credits: [{ role: 'Designer', name: 'Shmookeslawn' }],
    bg: 'linear-gradient(135deg,#120d00,#3d2b00)'
  },
  {
    cat: 'graphic-design',
    title: 'Poster Series',
    year: '2023',
    desc: 'Six-piece editorial poster series for a film festival. Bold typographic hierarchy meets archival imagery.',
    icon: '⬡',
    file: '/projects/poster-series.jpg',
    credits: [{ role: 'Designer', name: 'Shmookeslawn' }],
    bg: 'linear-gradient(135deg,#0d1208,#2d3818)'
  }
];

const DUR = 6000;

function App() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [bodyUnlocked, setBodyUnlocked] = useState(true);
  const [loaderHidden, setLoaderHidden] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [filter, setFilter] = useState('all');
  const [lightboxProject, setLightboxProject] = useState(null);
  const [creditsOpen, setCreditsOpen] = useState(false);
  const [progressStyle, setProgressStyle] = useState({ width: '0%', transition: 'none' });
  const cursorRef = useRef(null);
  const intervalRef = useRef(null);

  const filteredProjects = useMemo(
    () => projects.filter((project) => filter === 'all' || project.cat === filter),
    [filter]
  );

  const projectCount = filter === 'photo-edit' ? PHOTO_EDITS.length : filteredProjects.length;

  const isVideoFile = (file) => /\.(mp4|webm|ogg|mov)$/i.test(file);
  const isImageFile = (file) => /\.(jpe?g|png|webp|gif|avif|svg|heic)$/i.test(file);

  useEffect(() => {
    const timeout = window.setTimeout(() => setLoaderHidden(true), 1900);
    return () => window.clearTimeout(timeout);
  }, []);

  useEffect(() => {
    const cursor = cursorRef.current;
    if (!cursor) return;

    const onMouseMove = (event) => {
      cursor.style.left = `${event.clientX}px`;
      cursor.style.top = `${event.clientY}px`;
    };

    const addHover = () => cursor.classList.add('big');
    const removeHover = () => cursor.classList.remove('big');

    const hoverables = Array.from(document.querySelectorAll('a,button,.wr,.dot,.ftab'));
    document.addEventListener('mousemove', onMouseMove);
    hoverables.forEach((el) => {
      el.addEventListener('mouseenter', addHover);
      el.addEventListener('mouseleave', removeHover);
    });

    return () => {
      document.removeEventListener('mousemove', onMouseMove);
      hoverables.forEach((el) => {
        el.removeEventListener('mouseenter', addHover);
        el.removeEventListener('mouseleave', removeHover);
      });
    };
  }, []);

  useEffect(() => {
    const startProgress = () => {
      setProgressStyle({ width: '0%', transition: 'none' });
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setProgressStyle({ width: '100%', transition: `width ${DUR}ms linear` });
        });
      });
    };

    startProgress();
  }, [currentSlide]);

  useEffect(() => {
    intervalRef.current = window.setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, DUR);
    return () => window.clearInterval(intervalRef.current);
  }, []);

  useEffect(() => {
    const hero = document.getElementById('hero');
    if (!hero) return;

    const onWheel = (event) => {
      if (!bodyUnlocked) event.preventDefault();
    };
    const onTouchMove = (event) => {
      if (!bodyUnlocked) event.preventDefault();
    };

    hero.addEventListener('wheel', onWheel, { passive: false });
    hero.addEventListener('touchmove', onTouchMove, { passive: false });
    return () => {
      hero.removeEventListener('wheel', onWheel);
      hero.removeEventListener('touchmove', onTouchMove);
    };
  }, [bodyUnlocked]);

  useEffect(() => {
    document.body.classList.toggle('unlocked', bodyUnlocked);
    if (lightboxProject) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [bodyUnlocked, lightboxProject]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        if (lightboxProject) {
          setLightboxProject(null);
        } else if (drawerOpen) {
          setDrawerOpen(false);
          setAboutOpen(false);
        }
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen, lightboxProject]);

  const closeDrawer = () => {
    setDrawerOpen(false);
    setAboutOpen(false);
  };

  const toggleDrawer = () => {
    setDrawerOpen((state) => !state);
    if (aboutOpen) setAboutOpen(false);
  };

  const openAboutPanel = (event) => {
    event.preventDefault();
    setAboutOpen(true);
  };

  const closeAboutPanel = () => {
    setAboutOpen(false);
  };

  const goHome = (event) => {
    event.preventDefault();
    closeDrawer();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navTo = (target, event) => {
    event.preventDefault();
    closeDrawer();
    if (target === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setBodyUnlocked(true);
    setTimeout(() => {
      const element = document.getElementById(target);
      if (element) element.scrollIntoView({ behavior: 'smooth' });
    }, 300);
  };

  const enterWorks = (event) => {
    event.preventDefault();
    setBodyUnlocked(true);
    document.getElementById('works')?.scrollIntoView({ behavior: 'smooth' });
  };

  const openLB = (project) => {
    setLightboxProject(project);
    setCreditsOpen(false);
  };

  const closeLB = () => {
    setLightboxProject(null);
  };

  const toggleCredits = () => {
    setCreditsOpen((value) => !value);
  };

  return (
    <>
      <div id="cur" ref={cursorRef} />
      <div id="loader" className={loaderHidden ? 'hide' : ''}>
        <div className="ld-name">Shmookeslawn</div>
        <div className="ld-bar-wrap">
          <div className="ld-bar" />
        </div>
      </div>

      <nav id="nav">
        <a href="#" className="nav-logo" onClick={goHome}>
          Shmookeslawn
        </a>
        <button id="menu-btn" className={drawerOpen ? 'open' : ''} onClick={toggleDrawer}>
          <div className="mbars">
            <div className="mbar" />
            <div className="mbar" />
            <div className="mbar" />
          </div>
          <span id="menu-lbl">{drawerOpen ? 'Close' : 'Menu'}</span>
        </button>
      </nav>

      <div id="dr-ov" className={drawerOpen ? 'open' : ''} onClick={closeDrawer} />

      <div id="drawer" className={drawerOpen ? 'open' : ''}>
        <div id="dr-main" className={aboutOpen ? 'hidden' : ''}>
          <div className="dr-label">Navigate</div>
          <div className="dr-links">
            <a href="#" className="dr-a" onClick={(e) => navTo('home', e)}>
              Home
            </a>
            <a href="#works" className="dr-a" onClick={()=>setDrawerOpen(false)}>
              Works
            </a>
            <a href="#contact" className="dr-a" onClick={(e) => navTo('contact', e)}>
              Contact
            </a>
          </div>
          <div className="dr-footer">
            <a href="https://www.instagram.com/shmookeslawn?igsh=NXN3eTVpbXh6aDh0" target="_blank" rel="noreferrer" className="dr-social" aria-label="Instagram">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <path d="M7 2C4.24 2 2 4.24 2 7v10c0 2.76 2.24 5 5 5h10c2.76 0 5-2.24 5-5V7c0-2.76-2.24-5-5-5H7zm10 2a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3h10zm-5 3a5 5 0 1 0 .001 10.001A5 5 0 0 0 12 7zm0 2a3 3 0 1 1 0 6 3 3 0 0 1 0-6zm4.5-3.5a1.5 1.5 0 1 0 .001 3.001A1.5 1.5 0 0 0 16.5 5.5z"/>
              </svg>
            </a>
            <a href="https://twitter.com/shmookelawn" target="_blank" rel="noreferrer" className="dr-social" aria-label="X">
              <img src="/x-logo.jpg" alt="X logo" width="20" height="20" />
            </a>
          </div>
        </div>

        <div id="dr-about" className={aboutOpen ? 'open' : ''}>
          <button className="dr-back" onClick={closeAboutPanel}>
            ← Back
          </button>
          <div className="dr-label" style={{ marginTop: 32 }}>
            About Me
          </div>
          <div className="dr-about-body">
            <p className="dr-about-name">Hi, I'm Shmookeslawn.</p>
            <p className="dr-about-txt">
              I'm a 22-year-old Nigerian filmmaker, graphic designer, photo editor, and photographer based in Abuja.
            </p>
            <p className="dr-about-txt">
              I'm a multidisciplinary creative who works across different fields, combining design, visuals, and storytelling to create work that connects with people. From branding and graphics to photography, fashion, and filmmaking, I enjoy exploring different forms of creativity and bringing ideas to life through visuals.
            </p>
          </div>
          <div className="dr-about-grid">
            <div>
              <div className="a-lbl">Based</div>
              <div className="dr-about-val">Abuja, Nigeria</div>
            </div>
            <div>
              <div className="a-lbl">Age</div>
              <div className="dr-about-val">22</div>
            </div>
          </div>
        </div>
      </div>

      <section id="hero">
        {slides.map((slide, index) => (
          <div key={slide.title} className={`slide ${currentSlide === index ? 'active' : ''}`}>
            <div
              className="sl-bg"
              style={{ background: slide.file ? undefined : slide.bg }}
            >
              {slide.file && isVideoFile(slide.file) && (
                <video
                  className="sl-media"
                  src={slide.file}
                  autoPlay
                  muted
                  loop
                  playsInline
                />
              )}
              {slide.file && isImageFile(slide.file) && (
                <img className="sl-media" src={slide.file} alt={slide.title.replace(/\n/g, ' ')} />
              )}
            </div>
            <div className="sl-ov" />
            <div className="sl-info">
              <div className="sl-meta">
                <div className="sl-cat">{slide.cat}</div>
                <div className="sl-title">{slide.title.split('\n').map((line, idx) => (<span key={idx}>{line}<br /></span>))}</div>
              </div>
              <a href="#works" className="sl-btn" onClick={enterWorks}>
                View More
              </a>
            </div>
          </div>
        ))}

        <div className="h-dots" id="dots">
          {slides.map((_, index) => (
            <div
              key={index}
              className={`dot ${currentSlide === index ? 'active' : ''}`}
              data-i={index}
              onClick={() => {
                setCurrentSlide(index);
                window.clearInterval(intervalRef.current);
                intervalRef.current = window.setInterval(() => {
                  setCurrentSlide((prev) => (prev + 1) % slides.length);
                }, DUR);
              }}
            />
          ))}
        </div>
        <div className="h-prog" id="hprog" style={progressStyle} />
      </section>

      <section id="works">
        <div className="wh">
          <div className="wh-title">Selected Works</div>
          <div className="wh-count">{projectCount} {projectCount === 1 ? 'Project' : 'Projects'}</div>
        </div>
        <div className="frow">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              className={`ftab ${filter === tab.id ? 'on' : ''}`}
              data-f={tab.id}
              onClick={() => setFilter(tab.id)}
            >
              {tab.label}
            </button>
          ))}

          <button
            key={'photo-edit'}
            className={`ftab ${filter === 'photo-edit' ? 'on' : ''}`}
            data-f={'photo-edit'}
            onClick={() => setFilter('photo-edit')}
          >
            Photo Editor
          </button>
        </div>

        {filter === 'photo-edit' ? (
          <div className="photo-grid">
            {PHOTO_EDITS.map((entry, index) => (
              <div
                key={entry.file}
                className="photo-tile"
                style={{ animationDelay: `${index * 80}ms` }}
                onClick={() => openLB({ file: entry.file, cat: 'photo-edit', title: '', year: '' , credits: [] })}
              >
                <div className="photo-tile-media">
                  {entry.file && isImageFile(entry.file) ? (
                    <img src={entry.file} alt="" />
                  ) : entry.file && isVideoFile(entry.file) ? (
                    <video src={entry.file} muted loop playsInline />
                  ) : (
                    <div className="rth-fallback" />
                  )}
                </div>
               
              </div>
            ))}
          </div>
        ) : (
          filteredProjects.map((project, index) => (
            <div
              key={project.title}
              className="wr"
              data-cat={project.cat}
              data-title={project.title}
              data-year={project.year}
              data-desc={project.desc}
              data-icon={project.icon}
              data-credits={JSON.stringify(project.credits)}
              onClick={() => openLB(project)}
            >
              <div className="rn">{String(index + 1).padStart(2, '0')}</div>
              <div className="rth-w">
                <div className="rth">
                  {project.file && isVideoFile(project.file) ? (
                    <video className="rth-media" src={project.file} muted loop playsInline />
                  ) : project.file && isImageFile(project.file) ? (
                    <img className="rth-media" src={project.file} alt={project.title} />
                  ) : (
                    <div className="rth-fallback" style={{ background: project.bg }} />
                  )}
                </div>
              </div>
              <div className="rb">
                <div className="rt">{project.title}</div>
                <div className="rs">{project.cat === 'filmmaker' ? 'Filmmaker' : project.cat === 'photo-edit' ? 'Photo Editor' : project.cat === 'graphic-design' ? 'Graphics Designer' : 'Photographer'}</div>
              </div>
              <div className="ry">{project.year}</div>
              <div className="rarr">↗</div>
            </div>
          ))
        )}
      </section>

      <section id="about">
        
        <div className="a-body">
          
          <div className="a-grid">
            <div>
              <div className="a-lbl">Disciplines</div>
              <div className="a-val">Photography<br />Photo Editing<br />Graphic Design</div>
            </div>
            <div>
              <div className="a-lbl">Available for</div>
              <div className="a-val">Commissions<br />Collaborations<br />Exhibitions</div>
            </div>
            <div>
              <div className="a-lbl">Based</div>
              <div className="a-val">Abuja, Nigeria</div>
            </div>
            <div>
              <div className="a-lbl">Since</div>
              <div className="a-val">2022</div>
            </div>
          </div>
        </div>
      </section>

      <section id="contact">
        <div className="c-lbl">Let's work together</div>
        <div className="c-head">Get in<br />touch.</div>
        <a href="mailto:shmookelawn@gmail.com" className="c-email" style={{ textTransform: 'lowercase' }}>
          shmookelawn@gmail.com
        </a>
        

        <div className="d-flex gap-3 justify-content-center align-items-center">
            <a href="https://www.instagram.com/shmookeslawn?igsh=NXN3eTVpbXh6aDh0" target="_blank" rel="noreferrer" className="dr-social" aria-label="Instagram">
              <svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <path d="M7 2C4.24 2 2 4.24 2 7v10c0 2.76 2.24 5 5 5h10c2.76 0 5-2.24 5-5V7c0-2.76-2.24-5-5-5H7zm10 2a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3h10zm-5 3a5 5 0 1 0 .001 10.001A5 5 0 0 0 12 7zm0 2a3 3 0 1 1 0 6 3 3 0 0 1 0-6zm4.5-3.5a1.5 1.5 0 1 0 .001 3.001A1.5 1.5 0 0 0 16.5 5.5z"/>
              </svg>
            </a>
            <a href="https://twitter.com/shmookelawn" target="_blank" rel="noreferrer" className="dr-social" aria-label="X">
              <img src="/x-logo.jpg" alt="X logo" width="40" height="40" />
            </a>
          </div>
      </section>

      <footer>
        <span>© {new Date().getFullYear()} Shmookeslawn</span>
        <span>Photography · Film · Graphic Design · Photo Editing</span>
      </footer>

      <div id="lb" className={`${lightboxProject ? 'open' : ''} overflow-scroll`} onClick={(event) => { if (event.target === event.currentTarget) closeLB(); }}>
        <div className="lb-in ">
          <div className="lb-img w-100" id="lbIcon" style={{maxHeight: 500}}>
            {lightboxProject?.file && isVideoFile(lightboxProject.file) ? (
              <video className="lb-media w-100 h-100" src={lightboxProject.file} controls autoPlay muted loop playsInline />
            ) : lightboxProject?.file && isImageFile(lightboxProject.file) ? (
              <img className="lb-media w-100 h-100" style={{objectFit:'contain'}} src={lightboxProject.file} alt={lightboxProject?.title || ''} />
            ) : (
              <div>{lightboxProject?.icon || '📁'}</div>
            )}
          </div>
          <div className="lb-meta">
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="lb-cat" id="lbCat">
                {lightboxProject ? `${lightboxProject.cat.replace(/-/g, ' ').toUpperCase()} · ${lightboxProject.year}` : ''}
              </div>
              <div className="lb-t" id="lbTitle">{lightboxProject?.title || ''}</div>
              <div className="lb-d" id="lbDesc">{lightboxProject?.desc || ''}</div>
              {lightboxProject?.cat !== 'photo-edit' && (
                <>
                  <button className={`lb-credits-btn ${creditsOpen ? 'open' : ''}`} id="creditsBtn" onClick={toggleCredits}>
                    <span className="cb-arrow">›</span> View Credits
                  </button>
                  <div className={`lb-credits-panel ${creditsOpen ? 'open' : ''}`} id="creditsPanel">
                    {lightboxProject?.credits?.length ? (
                      lightboxProject.credits.map((credit) => (
                        <div key={`${credit.role}-${credit.name}`} className="lb-credit-row">
                          <span className="lb-credit-role">{credit.role}</span>
                          <span className="lb-credit-name">{credit.name}</span>
                        </div>
                      ))
                    ) : (
                      <p className="lb-no-credits">No credits listed.</p>
                    )}
                  </div>
                </>
              )}
            </div>
            <button className="lb-x" onClick={closeLB}>
              ✕
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

export default App;
