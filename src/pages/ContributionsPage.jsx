import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CircleDot,
  ExternalLink,
  GitPullRequest,
  X,
} from 'lucide-react';
import SplitText from '../components/ReactBits/SplitText';
import SpotlightCard from '../components/ReactBits/SpotlightCard';
import Magnet from '../components/ReactBits/Magnet';
import { PROJECT_META, TASKS } from '../data/wyagData';

gsap.registerPlugin(ScrollTrigger);

const FILTERS = ['All', 'cmd_init', 'repo_*', 'index_*', 'Objects & Revs'];

export default function ContributionsPage({ onNavigate }) {
  const [activeFilter, setActiveFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTask, setSelectedTask] = useState(null);
  const gridRef = useRef(null);
  const modalRef = useRef(null);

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
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        const cards = gsap.utils.toArray('.flashcard');
        cards.forEach((card, idx) => {
          gsap.fromTo(
            card,
            { scale: 0.92, y: 40, opacity: 0 },
            {
              scale: 1,
              y: 0,
              opacity: 1,
              duration: 0.55,
              ease: 'back.out(1.4)',
              scrollTrigger: {
                trigger: card,
                start: 'top 92%',
                once: true,
              },
            }
          );

          if (idx < cards.length - 1) {
            gsap.to(card, {
              scale: 0.94,
              opacity: 0.55,
              ease: 'none',
              scrollTrigger: {
                trigger: cards[idx + 1],
                start: 'top 80%',
                end: 'top 25%',
                scrub: true,
              },
            });
          }
        });

        gsap.from('.link-row', {
          x: -28,
          opacity: 0,
          duration: 0.55,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.link-row',
            start: 'top 88%',
            once: true,
          },
        });
      }, gridRef);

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

  return (
    <div className="page-shell">
      <header className="hero" style={{ paddingBottom: '32px' }}>
        <div className="container">
          <button
            type="button"
            className="back-pill"
            onClick={() => onNavigate('overview')}
          >
            <ArrowLeft size={14} />
            Back to Overview
          </button>

          <div className="eyebrow">Page 02 • Contributions</div>
          <SplitText
            as="h1"
            className="hero-title"
            text="10 Issues & Pull Requests"
          />
          <p className="hero-lead">
            Every task (<code>R21-T021</code> → <code>R21-T030</code>) targets a specific Git
            plumbing or porcelain function. Click any card to pop up its full verification details.
          </p>
        </div>
      </header>

      <section className="section" style={{ paddingTop: '24px' }}>
        <div className="container">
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

          <div ref={gridRef} className="flashcard-deck">
            {filteredTasks.map((task, idx) => (
              <SpotlightCard
                key={task.id}
                className="flashcard"
                spotlightColor="rgba(192, 132, 252, 0.18)"
                style={{ cursor: 'pointer', zIndex: idx + 1 }}
                onClick={() => setSelectedTask(task)}
              >
                <div>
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
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontSize: '12px',
                      fontFamily: 'var(--mono)',
                      color: 'var(--g)',
                    }}
                  >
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
              </SpotlightCard>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="eyebrow">Repository</div>
          <h2 className="section-title">Explore the Source</h2>

          <a href={PROJECT_META.issuesUrl} target="_blank" rel="noreferrer" className="link-row">
            <div>
              <small>GitHub Issues</small>
              Mayank Gupta (R21-T021 → T030)
            </div>
            <span className="arrow-circle"><ArrowRight size={22} /></span>
          </a>

          <a href={PROJECT_META.pullsUrl} target="_blank" rel="noreferrer" className="link-row">
            <div>
              <small>Pull Requests</small>
              S-AI-Projects / Pulls #114–#123
            </div>
            <span className="arrow-circle"><ArrowRight size={22} /></span>
          </a>

          <a href={PROJECT_META.upstreamUrl} target="_blank" rel="noreferrer" className="link-row">
            <div>
              <small>Upstream Literate Program</small>
              thblt / write-yourself-a-git
            </div>
            <span className="arrow-circle"><ArrowRight size={22} /></span>
          </a>

          <div style={{ marginTop: '40px' }}>
            <Magnet>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => onNavigate('overview')}
              >
                <ArrowLeft size={15} />
                Return to Overview
              </button>
            </Magnet>
          </div>
        </div>
      </section>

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
