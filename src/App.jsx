import { useEffect, useMemo, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  CircleDot,
  Database,
  ExternalLink,
  FileCode2,
  FolderGit2,
  Github,
  GitPullRequest,
  X,
} from 'lucide-react';
import AuroraBg from './components/ReactBits/AuroraBg';
import CustomCursor from './components/CustomCursor';
import SplitText from './components/ReactBits/SplitText';
import SpotlightCard from './components/ReactBits/SpotlightCard';
import DecryptedText from './components/ReactBits/DecryptedText';
import Magnet from './components/ReactBits/Magnet';
import ShinyText from './components/ReactBits/ShinyText';
import CountUp from './components/ReactBits/CountUp';
import WyagPlayground from './components/WyagPlayground';
import { ARCHITECTURE_STEPS, PROJECT_META, TASKS } from './data/wyagData';
import './App.css';

gsap.registerPlugin(ScrollTrigger);

const FILTERS = ['All', 'cmd_init', 'repo_*', 'index_*', 'Objects & Revs'];

const SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'project', label: 'Project' },
  { id: 'pipeline', label: 'Pipeline' },
  { id: 'internals', label: 'Internals' },
  { id: 'contributions', label: '10 PRs' },
  { id: 'links', label: 'Links' },
];

const GIT_OBJECTS = [
  {
    type: 'blob',
    icon: FileCode2,
    color: '#c084fc',
    desc: 'Raw file contents compressed with zlib and addressed by their SHA-1 header + payload hash.',
    example: 'blob 14\\0hello wyag\\n',
  },
  {
    type: 'tree',
    icon: FolderGit2,
    color: '#e879f9',
    desc: 'Directory snapshot mapping file modes, names, and SHA-1 pointers to blobs or nested trees.',
    example: '100644 notes.txt -> <sha1>',
  },
  {
    type: 'commit',
    icon: Database,
    color: '#818cf8',
    desc: 'Immutable history node linking a root tree, parent commit(s), author/committer metadata, and message.',
    example: 'tree <sha1>\\nparent <sha1>',
  },
];

export default function App() {
  const [activeSection, setActiveSection] = useState('overview');
  const [activeFilter, setActiveFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTask, setSelectedTask] = useState(null);
  const [selectedObject, setSelectedObject] = useState(null);
  const [stackOpen, setStackOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showTopBtn, setShowTopBtn] = useState(false);

  const progressRef = useRef(null);
  const mainRef = useRef(null);
  const archRef = useRef(null);
  const lineRef = useRef(null);
  const deckRef = useRef(null);
  const modalRef = useRef(null);
  const lenisRef = useRef(null);

  const filteredTasks = useMemo(() => {
    return TASKS.filter((task) => {
      const matchesFilter =
        activeFilter === 'All' ||
        (activeFilter === 'cmd_init' && task.targetFn === 'cmd_init') ||
        (activeFilter === 'repo_*' && task.targetFn.startsWith('repo_')) ||
        (activeFilter === 'index_*' && task.targetFn.startsWith('index_')) ||
        (activeFilter === 'Objects & Revs' &&
          ['ls_tree', 'object_write', 'cmd_rev_parse'].includes(task.targetFn));

      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        task.id.toLowerCase().includes(q) ||
        task.title.toLowerCase().includes(q) ||
        task.targetFn.toLowerCase().includes(q) ||
        task.taskType.toLowerCase().includes(q) ||
        `#${task.prNumber}`.includes(q) ||
        `#${task.issueNumber}`.includes(q);

      return matchesFilter && matchesQuery;
    });
  }, [activeFilter, searchQuery]);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    const skewTo = gsap.quickTo('.stat-card', 'skewY', {
      duration: 0.35,
      ease: 'power3.out',
    });

    lenis.on('scroll', ({ velocity, progress, scroll }) => {
      ScrollTrigger.update();
      setScrollProgress(progress || 0);
      setShowTopBtn(scroll > 260);
      skewTo(gsap.utils.clamp(-2.0, 2.0, velocity * 0.07));
    });

    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        if (progressRef.current) {
          gsap.to(progressRef.current, {
            width: '100%',
            ease: 'none',
            scrollTrigger: {
              trigger: document.documentElement,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 0.2,
            },
          });
        }

        const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        heroTl
          .from('.hero .eyebrow', { y: 18, opacity: 0, duration: 0.5 })
          .from('.hero-lead', { y: 20, opacity: 0, duration: 0.55 }, '-=0.25')
          .from(
            '.hero-actions > *',
            {
              scale: 0.88,
              y: 18,
              opacity: 0,
              duration: 0.45,
              stagger: 0.08,
              ease: 'back.out(1.7)',
              clearProps: 'transform',
            },
            '-=0.25'
          )
          .from(
            '.stat-card',
            {
              scale: 0.85,
              y: 28,
              opacity: 0,
              duration: 0.55,
              stagger: 0.08,
              ease: 'back.out(1.7)',
              clearProps: 'transform',
            },
            '-=0.2'
          );

        gsap.to('.flow-badge', {
          y: -5,
          duration: 1.8,
          stagger: 0.2,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });

        if (lineRef.current) {
          gsap.fromTo(
            lineRef.current,
            { scaleX: 0 },
            {
              scaleX: 1,
              duration: 1.2,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: archRef.current,
                start: 'top 82%',
                once: true,
              },
            }
          );
        }

        gsap.utils.toArray('.pop-node').forEach((node, idx) => {
          gsap.fromTo(
            node,
            { scale: 0.86, y: 40, opacity: 0 },
            {
              scale: 1,
              y: 0,
              opacity: 1,
              duration: 0.65,
              delay: (idx % 4) * 0.08,
              ease: 'back.out(1.6)',
              clearProps: 'transform',
              scrollTrigger: {
                trigger: node,
                start: 'top 90%',
                once: true,
              },
            }
          );
        });

        // 3D layer stack entrance animation
        gsap.utils.toArray('.layer-card').forEach((card, i) => {
          gsap.fromTo(
            card,
            {
              '--stack-lift': `${150 + i * 28}px`,
              '--stack-depth': '-220px',
              '--stack-scale': 0.84,
              opacity: 0,
            },
            {
              '--stack-lift': '0px',
              '--stack-depth': '0px',
              '--stack-scale': 1,
              opacity: 1,
              duration: 1.25,
              delay: i * 0.17,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: '#internals-stack',
                start: 'top 80%',
                once: true,
              },
            }
          );
        });

        SECTIONS.forEach(({ id }) => {
          const el = document.getElementById(id);
          if (!el) return;
          ScrollTrigger.create({
            trigger: el,
            start: 'top 45%',
            end: 'bottom 45%',
            onEnter: () => setActiveSection(id),
            onEnterBack: () => setActiveSection(id),
          });
        });
      }, mainRef);

      return () => ctx.revert();
    });

    return () => {
      mm.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.utils.toArray('.flashcard-sticky-wrap').forEach((wrap) => {
          gsap.fromTo(
            wrap.querySelector('.flashcard') || wrap,
            { scale: 0.94, y: 50, opacity: 0 },
            {
              scale: 1,
              y: 0,
              opacity: 1,
              duration: 0.55,
              ease: 'back.out(1.4)',
              clearProps: 'opacity,scale,y',
              scrollTrigger: {
                trigger: wrap,
                start: 'top 92%',
                once: true,
              },
            }
          );
        });
      }, deckRef);
      return () => ctx.revert();
    });
    return () => mm.revert();
  }, [activeFilter, searchQuery]);

  useEffect(() => {
    if (selectedTask && modalRef.current) {
      gsap.fromTo(
        modalRef.current,
        { scale: 0.82, y: 30, opacity: 0 },
        { scale: 1, y: 0, opacity: 1, duration: 0.42, ease: 'back.out(1.7)' }
      );
    }
  }, [selectedTask]);

  const scrollToSection = (id) => {
    lenisRef.current?.scrollTo(`#${id}`, {
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });
  };

  return (
    <div>
      <AuroraBg scrollProgress={scrollProgress} />
      <CustomCursor />
      <div ref={progressRef} className="scroll-progress" />

      <button
        type="button"
        className="brand-pill"
        onClick={() => scrollToSection('overview')}
      >
        <i />
        <span>{PROJECT_META.student}</span>
      </button>

      <main ref={mainRef} style={{ position: 'relative', zIndex: 1 }}>
        <header id="overview" className="hero">
          <div className="hero-chart" aria-hidden="true">
            {Array.from({ length: 44 }, (_, index) => {
              const wave = Math.abs(Math.sin(index * 1.73) * Math.cos(index * 0.31));
              const height = 12 + Math.round(wave * 80);
              return (
                <span
                  key={index}
                  style={{ '--bar-height': `${height}%`, '--bar-delay': `${(index % 9) * -0.19}s` }}
                />
              );
            })}
          </div>
          <div className="container hero-content">
            <div className="eyebrow">
              <DecryptedText text={`${PROJECT_META.repoName} • ${PROJECT_META.branch}`} />
            </div>

            <SplitText
              as="h1"
              className="hero-title"
              text="Git internals, built & verified."
            />

            <p className="hero-lead">
              <strong>{PROJECT_META.student}</strong> (<code>@{PROJECT_META.githubHandle}</code>) —
              ten scoped contributions (<code>R21-T021</code> to <code>R21-T030</code>) to{' '}
              <code>write-yourself-a-git</code>: literate Org-mode source edits, GNU Make tangling,
              Git CLI parity tests, and deterministic Python verification harnesses.
            </p>

            <div className="hero-actions">
              <Magnet>
                <button
                  type="button"
                  className="btn-acid"
                  onClick={() => scrollToSection('contributions')}
                >
                  Explore 10 Tasks &amp; PRs
                  <ArrowRight size={16} />
                </button>
              </Magnet>
              <Magnet>
                <a
                  href={PROJECT_META.issuesUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-ghost"
                >
                  <CircleDot size={16} />
                  GitHub Issues
                  <ExternalLink size={14} />
                </a>
              </Magnet>
              <Magnet>
                <a
                  href={PROJECT_META.pullsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-ghost"
                >
                  <GitPullRequest size={16} />
                  PRs (#114–#123)
                  <ExternalLink size={14} />
                </a>
              </Magnet>
            </div>

            <div className="stats-grid">
              <SpotlightCard className="stat-card">
                <div className="stat-value"><CountUp to={10} suffix=" / 10" /></div>
                <div className="stat-label">Assigned Issues</div>
              </SpotlightCard>
              <SpotlightCard className="stat-card">
                <div className="stat-value"><CountUp to={10} suffix=" PRs" /></div>
                <div className="stat-label">Submitted (#114–#123)</div>
              </SpotlightCard>
              <SpotlightCard className="stat-card">
                <div className="stat-value"><ShinyText text="Org-Mode" /></div>
                <div className="stat-label">Literate Source</div>
              </SpotlightCard>
              <SpotlightCard className="stat-card">
                <div className="stat-value"><ShinyText text="Git CLI" /></div>
                <div className="stat-label">Parity Verified</div>
              </SpotlightCard>
            </div>
          </div>
        </header>

        <section id="project" className="section project-section">
          <div className="container">
            <div className="eyebrow">Featured GitHub Project</div>
            <div className="project-feature">
              <div className="project-copy">
                <div className="project-mark"><Github size={22} /><span>OPEN SOURCE REPOSITORY</span></div>
                <h2 className="section-title">Write Yourself a Git</h2>
                <p className="section-lead">
                  A from-scratch Git implementation in Python, documented as a literate Org-mode program.
                  Explore the repository, its implementation pipeline, and the contributions featured here.
                </p>
                <a href={PROJECT_META.repoUrl} target="_blank" rel="noreferrer" className="btn-acid">
                  View the GitHub project <ExternalLink size={15} />
                </a>
              </div>
              <a href={PROJECT_META.repoUrl} target="_blank" rel="noreferrer" className="project-repo-card" aria-label={`Open GitHub repository ${PROJECT_META.repoName}`}>
                <div className="repo-card-top"><Github size={25} /><span>GITHUB PROJECT</span><ExternalLink size={15} /></div>
                <strong>{PROJECT_META.repoName}</strong>
                <p>Build the internals. Verify the behavior. Understand Git from the object store up.</p>
                <div className="repo-tags"><span>Python</span><span>Org-Mode</span><span>Git Internals</span></div>
              </a>
            </div>
          </div>
          <div className="container playground-container">
            <div className="playground-intro">
              <div className="eyebrow">Interactive Demo</div>
              <h3>Run a few Git internals.</h3>
              <p>Initialize a workspace, create a content-addressed blob, and read it back from the object store.</p>
            </div>
            <WyagPlayground />
          </div>
        </section>

        <section id="pipeline" className="section" ref={archRef}>
          <div className="container">
            <div className="eyebrow">How WYAG Works</div>
            <h2 className="section-title">Literate Pipeline</h2>
            <p className="section-lead">
              Every change starts in <code>write-yourself-a-git.org</code>, tangles into{' '}
              <code>libwyag.py</code> via Emacs + GNU Make, and is verified by both{' '}
              <code>wyag-tests.sh</code> and an isolated <code>work/R21-T0xx/check.py</code> harness.
            </p>

            <div className="flow-grid">
              <div ref={lineRef} className="flow-line-fill" />
              {ARCHITECTURE_STEPS.map((item) => (
                <div key={item.step} className="flow-node pop-node">
                  <div className="flow-badge">{item.step}</div>
                  <h3>{item.title}</h3>
                  <div className="flow-file">{item.file}</div>
                  <p>{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="internals" className="section internals-section">
          <div className="container internals-heading">
              <div className="eyebrow">Core Internals</div>
              <h2 className="section-title" style={{ marginBottom: '16px' }}>Pure objects.<br />Addressed by hash.</h2>
              <p className="section-lead" style={{ marginBottom: 0 }}>
                <code>wyag</code> mirrors the exact Git object store: every blob, tree, and commit
                is zlib-compressed and content-addressed by SHA-1 under <code>.git/objects/</code>.
              </p>
          </div>
          <div className="internals-explorer">
            <div className="internals-stack-wrap">
              <div className={`internals-stack ${stackOpen ? 'stack-open' : ''}`} id="internals-stack">
                {[...GIT_OBJECTS].reverse().map((obj, i) => {
                  const Icon = obj.icon;
                  const isSelected = selectedObject?.type === obj.type;
                  return (
                    <button
                      key={obj.type}
                      type="button"
                      className={`layer-card ${isSelected ? 'is-selected' : ''}`}
                      data-layer={i}
                      aria-label={`Inspect Git ${obj.type} object`}
                      aria-pressed={isSelected}
                      onClick={() => {
                        setSelectedObject(obj);
                        setStackOpen(true);
                      }}
                      style={{
                        '--layer-color': obj.color,
                        '--layer-i': i,
                        '--fan-x': stackOpen ? `${(i - 1) * 104 - i * 4}px` : '0px',
                        '--fan-y': stackOpen ? `${(1 - i) * 42 - i * 14}px` : '0px',
                        '--fan-depth': stackOpen ? `${i * 20}px` : '0px',
                      }}
                    >
                      <div className="layer-card-inner">
                        <div className="layer-label">
                          <span className="layer-dot" style={{ background: obj.color }} />
                          <span style={{ fontFamily: 'var(--mono)', fontSize: '12px', color: 'var(--mu)' }}>
                            object: {obj.type}
                          </span>
                          <Icon size={16} color={obj.color} style={{ marginLeft: 'auto' }} />
                        </div>
                        <div className="layer-code">
                          <code>{obj.example}</code>
                        </div>
                        <span className="layer-open-cue">
                          {isSelected ? 'Selected layer' : 'Click to inspect'} <ArrowRight size={13} />
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
            <aside className={`internals-detail-panel ${selectedObject ? 'has-selection' : ''}`} aria-live="polite">
              {selectedObject ? (() => {
                const Icon = selectedObject.icon;
                return (
                  <>
                    <div className="detail-kicker"><span style={{ background: selectedObject.color }} /> Selected object</div>
                    <div className="detail-heading">
                      <Icon size={22} color={selectedObject.color} />
                      <h3>{selectedObject.type}</h3>
                      <span>Git object</span>
                    </div>
                    <p className="detail-description">{selectedObject.desc}</p>
                    <div className="detail-code"><code>{selectedObject.example}</code></div>
                    <button
                      type="button"
                      className="detail-toggle"
                      aria-expanded={stackOpen}
                      onClick={() => setStackOpen((open) => !open)}
                    >
                      {stackOpen ? 'Collapse layers' : 'Open layers'}
                      <ArrowRight size={15} />
                    </button>
                  </>
                );
              })() : (
                <div className="detail-empty">
                  <div className="detail-kicker"><span /> Git object store</div>
                  <h3>Open a layer</h3>
                  <p>Click a card to fan open the stack and inspect how Git stores it.</p>
                  <div className="detail-orbit" aria-hidden="true"><span /><span /><span /></div>
                </div>
              )}
            </aside>
          </div>
        </section>

        <section id="contributions" className="section contributions-section">
          <div className="container">
            <div className="eyebrow">Contributions</div>
            <h2 className="section-title">10 Issues &amp; Pull Requests</h2>
            <p className="section-lead">
              Scroll through the stacked flashcard deck or filter by function. Click any card to
              pop open its full verification details.
            </p>

            <div className="filter-bar">
              <div className="filter-pills">
                {FILTERS.map((filter) => (
                  <button
                    key={filter}
                    type="button"
                    className={`filter-pill ${activeFilter === filter ? 'active' : ''}`}
                    onClick={() => setActiveFilter(filter)}
                  >
                    {filter}
                  </button>
                ))}
              </div>
              <input
                type="text"
                className="search-input"
                placeholder="Search task, function, or #PR..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div ref={deckRef} className="flashcard-deck">
              {filteredTasks.map((task, idx) => (
                <div key={task.id} className="flashcard-sticky-wrap" style={{ top: `${80 + idx * 8}px`, zIndex: idx + 1 }}>
                  <SpotlightCard
                    className="flashcard"
                    spotlightColor="rgba(192, 132, 252, 0.18)"
                    style={{ cursor: 'pointer' }}
                    onClick={() => setSelectedTask(task)}
                  >
                    <div className="flashcard-inner">
                      <div className="flashcard-left">
                        <div className="flashcard-num">#{task.prNumber}</div>
                        <div className="flashcard-meta">
                          {task.id} • {task.taskType}
                        </div>
                        <h3 className="task-title" style={{ fontSize: '22px' }}>
                          {task.title}
                        </h3>
                        <p className="task-summary" style={{ marginBottom: '12px' }}>
                          {task.summary}
                        </p>
                        <span className="flashcard-fn">
                          <CheckCircle2 size={14} />
                          {task.targetFn}
                        </span>
                      </div>

                      <div className="flashcard-right" onClick={(e) => e.stopPropagation()}>
                        <div className="task-cmd" style={{ marginBottom: 0 }}>
                          <code>$ {task.verification}</code>
                        </div>
                        <div className="task-links">
                          <a
                            href={task.issueUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="task-link"
                          >
                            <CircleDot size={13} color="#c084fc" />
                            Issue #{task.issueNumber}
                          </a>
                          <a
                            href={task.prUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="btn-acid"
                            style={{ padding: '8px 16px', fontSize: '12px' }}
                          >
                            <GitPullRequest size={13} />
                            PR #{task.prNumber}
                          </a>
                        </div>
                      </div>
                    </div>
                  </SpotlightCard>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="links" className="section">
          <div className="container">
            <div className="eyebrow">Repository</div>
            <h2 className="section-title">Explore the Source</h2>

            <a href={PROJECT_META.issuesUrl} target="_blank" rel="noreferrer" className="link-row">
              <div><small>GitHub Issues</small>Mayank Gupta (R21-T021 → T030)</div>
              <span className="arrow-circle"><ArrowRight size={22} /></span>
            </a>
            <a href={PROJECT_META.pullsUrl} target="_blank" rel="noreferrer" className="link-row">
              <div><small>Pull Requests</small>S-AI-Projects / Pulls #114–#123</div>
              <span className="arrow-circle"><ArrowRight size={22} /></span>
            </a>
            <a href={PROJECT_META.upstreamUrl} target="_blank" rel="noreferrer" className="link-row">
              <div><small>Upstream Literate Program</small>thblt / write-yourself-a-git</div>
              <span className="arrow-circle"><ArrowRight size={22} /></span>
            </a>
          </div>
        </section>
      </main>

      <footer className="container footer" style={{ position: 'relative', zIndex: 1 }}>
        <span>{PROJECT_META.student} (@{PROJECT_META.githubHandle})</span>
        <span>Lenis • GSAP • React Bits</span>
      </footer>

      <nav className="dock" aria-label="Section navigation">
        {SECTIONS.map((sec) => (
          <button
            key={sec.id}
            type="button"
            className={activeSection === sec.id ? 'on' : ''}
            onClick={() => scrollToSection(sec.id)}
          >
            {sec.label}
          </button>
        ))}
        {showTopBtn && (
          <button
            type="button"
            onClick={() => scrollToSection('overview')}
            aria-label="Scroll to top"
            title="Smooth scroll to top"
          >
            <ArrowUp size={14} />
          </button>
        )}
      </nav>

      {selectedTask && (
        <div className="modal-backdrop" onClick={() => setSelectedTask(null)}>
          <div
            ref={modalRef}
            className="task-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="modal-close"
              onClick={() => setSelectedTask(null)}
              aria-label="Close modal"
            >
              <X size={18} />
            </button>

            <div className="task-top" style={{ paddingRight: '36px' }}>
              <span className="task-id">{selectedTask.id} • {selectedTask.order} of 10</span>
              <span className="task-type">{selectedTask.taskType}</span>
            </div>

            <h2 style={{ fontSize: '24px', marginBottom: '12px', letterSpacing: '-0.02em' }}>
              {selectedTask.title}
            </h2>
            <p style={{ color: 'var(--mu)', marginBottom: '18px', fontSize: '15px' }}>
              {selectedTask.summary}
            </p>

            <div className="task-cmd" style={{ marginBottom: '20px' }}>
              <code>$ {selectedTask.verification}</code>
            </div>

            <div className="task-links">
              <a
                href={selectedTask.issueUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-acid"
                style={{ padding: '11px 20px', fontSize: '13px' }}
              >
                <CircleDot size={15} />
                View Issue #{selectedTask.issueNumber}
                <ExternalLink size={13} />
              </a>
              <a
                href={selectedTask.prUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-ghost"
                style={{ padding: '11px 20px', fontSize: '13px' }}
              >
                <GitPullRequest size={15} />
                View PR #{selectedTask.prNumber}
                <ExternalLink size={13} />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
