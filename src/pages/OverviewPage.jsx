import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  CircleDot,
  ExternalLink,
  GitPullRequest,
  FolderGit2,
  Database,
  FileCode2,
} from 'lucide-react';
import SplitText from '../components/ReactBits/SplitText';
import SpotlightCard from '../components/ReactBits/SpotlightCard';
import DecryptedText from '../components/ReactBits/DecryptedText';
import Magnet from '../components/ReactBits/Magnet';
import ShinyText from '../components/ReactBits/ShinyText';
import CountUp from '../components/ReactBits/CountUp';
import { ARCHITECTURE_STEPS, PROJECT_META } from '../data/wyagData';

gsap.registerPlugin(ScrollTrigger);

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

export default function OverviewPage({ onNavigate }) {
  const pageRef = useRef(null);
  const archRef = useRef(null);
  const lineRef = useRef(null);

  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        heroTl
          .from('.hero .eyebrow', { y: 18, opacity: 0, duration: 0.5 })
          .from('.hero-lead', { y: 20, opacity: 0, duration: 0.55 }, '-=0.25')
          .from('.hero-actions > *', {
            scale: 0.88,
            y: 18,
            opacity: 0,
            duration: 0.45,
            stagger: 0.08,
            ease: 'back.out(1.7)',
            clearProps: 'transform',
          }, '-=0.25')
          .from('.stat-card', {
            scale: 0.85,
            y: 28,
            opacity: 0,
            duration: 0.55,
            stagger: 0.08,
            ease: 'back.out(1.7)',
            clearProps: 'transform',
          }, '-=0.2');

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
              delay: idx * 0.08,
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
      }, pageRef);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <div ref={pageRef} className="page-shell">
      <header className="hero">
        <div className="container">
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
                onClick={() => onNavigate('contributions')}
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

      <section className="section" ref={archRef}>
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

      <section className="section">
        <div className="container">
          <div className="eyebrow">Core Internals</div>
          <h2 className="section-title">Content-Addressable Store</h2>
          <p className="section-lead">
            <code>wyag</code> interoperates with real Git repositories by implementing the exact
            object format, index binary layout, and ref resolution rules under <code>.git/</code>.
          </p>

          <div className="objects-grid">
            {GIT_OBJECTS.map((obj) => {
              const Icon = obj.icon;
              return (
                <SpotlightCard
                  key={obj.type}
                  className="task-card pop-node"
                  spotlightColor={`${obj.color}28`}
                >
                  <div className="task-top">
                    <span className="task-id" style={{ color: obj.color, background: `${obj.color}1a` }}>
                      object: {obj.type}
                    </span>
                    <Icon size={18} color={obj.color} />
                  </div>
                  <p className="task-summary">{obj.desc}</p>
                  <div className="task-cmd">
                    <code>{obj.example}</code>
                  </div>
                </SpotlightCard>
              );
            })}
          </div>

          <div className="next-page-banner pop-node">
            <div>
              <div className="eyebrow">Page 02</div>
              <h3>Inspect all 10 Issues &amp; Pull Requests</h3>
              <p>Filter by function, search by PR number, and click any card to pop open details.</p>
            </div>
            <Magnet>
              <button
                type="button"
                className="btn-acid"
                onClick={() => onNavigate('contributions')}
              >
                Open Tasks &amp; PRs
                <ArrowRight size={16} />
              </button>
            </Magnet>
          </div>
        </div>
      </section>
    </div>
  );
}
