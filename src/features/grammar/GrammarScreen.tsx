import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft, ChevronRight, Mic, BookOpen, ToggleLeft,
  Zap, Palette, User, HelpCircle, Clock, MapPin,
  RotateCcw, SkipForward, RefreshCw, Link2, Layers,
  ArrowLeftRight, Wrench, PenLine, ChevronDown, ChevronUp,
} from 'lucide-react';
import type { GrammarRule, Level } from '../../core/types';
import { LEVELS } from '../../core/vocab/levels';
import { GrammarCard } from './GrammarCard';
import './Grammar.css';

import a1 from '../../core/grammar/data/a1.json';
import a2 from '../../core/grammar/data/a2.json';
import b1 from '../../core/grammar/data/b1.json';
import b2 from '../../core/grammar/data/b2.json';
import c1 from '../../core/grammar/data/c1.json';
import c2 from '../../core/grammar/data/c2.json';

const ALL_RULES: GrammarRule[] = [
  ...(a1 as GrammarRule[]),
  ...(a2 as GrammarRule[]),
  ...(b1 as GrammarRule[]),
  ...(b2 as GrammarRule[]),
  ...(c1 as GrammarRule[]),
  ...(c2 as GrammarRule[]),
];

// ── Lucide icon map per topic ──
const TOPIC_ICON: Record<string, React.ReactNode> = {
  'Pronunciation & Alphabet': <Mic size={16} />,
  'Nouns & Articles':         <BookOpen size={16} />,
  'Ser & Estar':              <ToggleLeft size={16} />,
  'Present Tense':            <ChevronRight size={16} />,
  'Irregular Verbs':          <Zap size={16} />,
  'Adjectives':               <Palette size={16} />,
  'Pronouns':                 <User size={16} />,
  'Question Words':           <HelpCircle size={16} />,
  'Numbers & Time':           <Clock size={16} />,
  'Prepositions':             <MapPin size={16} />,
  'Past Tenses':              <RotateCcw size={16} />,
  'Future & Conditional':     <SkipForward size={16} />,
  'Reflexive Verbs':          <RefreshCw size={16} />,
  'Discourse Connectors':     <Link2 size={16} />,
  'Subjunctive':              <Layers size={16} />,
  'Passive Voice':            <ArrowLeftRight size={16} />,
  'Verbal Periphrases':       <Wrench size={16} />,
  'Style & Register':         <PenLine size={16} />,
};

// ── Difficulty-ordered sections ──
interface GrammarSection {
  id: string;
  label: string;
  levelRange: string;
  accent: string;
  topics: string[];
}

const SECTIONS: GrammarSection[] = [
  {
    id: 'foundations',
    label: 'Foundations',
    levelRange: 'A1',
    accent: '#4a9eff',
    topics: ['Pronunciation & Alphabet', 'Nouns & Articles', 'Ser & Estar', 'Numbers & Time', 'Question Words'],
  },
  {
    id: 'present',
    label: 'Present & Core Grammar',
    levelRange: 'A1 – A2',
    accent: '#38c47a',
    topics: ['Present Tense', 'Irregular Verbs', 'Adjectives', 'Pronouns', 'Prepositions'],
  },
  {
    id: 'past',
    label: 'Past Tenses',
    levelRange: 'A2 – B1',
    accent: '#f6a623',
    topics: ['Past Tenses', 'Reflexive Verbs'],
  },
  {
    id: 'future',
    label: 'Future & Conditional',
    levelRange: 'B1 – B2',
    accent: '#9f7aea',
    topics: ['Future & Conditional', 'Verbal Periphrases'],
  },
  {
    id: 'subjunctive',
    label: 'Subjunctive',
    levelRange: 'B1 – C1',
    accent: '#e05c94',
    topics: ['Subjunctive'],
  },
  {
    id: 'advanced',
    label: 'Advanced',
    levelRange: 'B2 – C2',
    accent: '#e25454',
    topics: ['Passive Voice', 'Discourse Connectors', 'Style & Register'],
  },
];

// ── Tenses overview data ──
const TENSES_TABLE = [
  { zone: 'past',    color: '#f6a623', tenses: ['Pretérito indefinido', 'Pretérito imperfecto', 'Pretérito perfecto compuesto', 'Pluscuamperfecto'] },
  { zone: 'present', color: '#38c47a', tenses: ['Presente de indicativo', 'Estar + gerundio', 'Ser & Estar', 'Hay (there is/are)'] },
  { zone: 'future',  color: '#4a9eff', tenses: ['Ir + a + infinitivo', 'Futuro simple', 'Condicional simple', 'Si + subj. + cond.'] },
  { zone: 'subj',    color: '#e05c94', tenses: ['Subj. presente', 'Subj. imperfecto', 'Subj. pluscuamperfecto', 'Ojalá / quizás…'] },
];

const ZONE_LABEL: Record<string, string> = {
  past: 'Past', present: 'Present', future: 'Future', subj: 'Subjunctive',
};

interface Props { defaultLevel?: Level; }

export function GrammarScreen({ defaultLevel = 'a1' }: Props) {
  const navigate = useNavigate();
  const [selectedRule, setSelectedRule]   = useState<GrammarRule | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [levelFilter, setLevelFilter]     = useState<Level | 'all'>('all');
  const [showChart, setShowChart]         = useState(false);
  const [_defaultLevel] = useState<Level>(defaultLevel);

  // ── Rule detail ──
  if (selectedRule) {
    return (
      <div className="grammar-screen">
        <div className="screen-header">
          <button className="back-btn grm-back-btn" onClick={() => setSelectedRule(null)}>
            <ArrowLeft size={16} /> Back
          </button>
          <h1 className="screen-title grm-screen-title">Grammar</h1>
        </div>
        <GrammarCard rule={selectedRule} onClose={() => setSelectedRule(null)} />
      </div>
    );
  }

  // ── Topic detail ──
  if (selectedTopic) {
    const section = SECTIONS.find((s) => s.topics.includes(selectedTopic));
    const accent  = section?.accent ?? '#e25454';
    const topicRules = ALL_RULES.filter(
      (r) => r.category === selectedTopic && (levelFilter === 'all' || r.level === levelFilter)
    );

    return (
      <div className="grammar-screen">
        <div className="screen-header">
          <button className="back-btn grm-back-btn" onClick={() => setSelectedTopic(null)}>
            <ArrowLeft size={16} /> Back
          </button>
          <h1 className="screen-title grm-screen-title">{selectedTopic}</h1>
        </div>

        <div className="grammar-level-pills">
          <button className={`grammar-pill ${levelFilter === 'all' ? 'grammar-pill-active' : ''}`} onClick={() => setLevelFilter('all')}>All</button>
          {LEVELS.map((lv) => (
            <button
              key={lv.id}
              className={`grammar-pill ${levelFilter === lv.id ? 'grammar-pill-active' : ''}`}
              style={levelFilter === lv.id ? { borderColor: lv.color + '60', color: lv.color, background: lv.color + '18' } : {}}
              onClick={() => setLevelFilter(lv.id)}
            >{lv.shortLabel}</button>
          ))}
        </div>

        {topicRules.length === 0
          ? <p className="grammar-empty-msg">No rules match this filter.</p>
          : (
            <div className="grammar-rule-list">
              {topicRules.map((rule) => {
                const lv = LEVELS.find((l) => l.id === rule.level)!;
                return (
                  <button key={rule.id} className="grammar-rule-btn" onClick={() => setSelectedRule(rule)}>
                    <span className="grb-icon-wrap" style={{ background: accent + '22', color: accent }}>
                      {TOPIC_ICON[selectedTopic] ?? <BookOpen size={16} />}
                    </span>
                    <div className="grb-body">
                      <div className="grb-meta">
                        <span className="grb-level-badge" style={{ background: lv.color + '25', color: lv.color }}>{lv.shortLabel}</span>
                        <span className="grb-title">{rule.title}</span>
                      </div>
                      <span className="grb-preview">{rule.examples[0]?.es ?? ''}</span>
                    </div>
                    <ChevronRight size={15} className="grb-arrow" />
                  </button>
                );
              })}
            </div>
          )
        }
      </div>
    );
  }

  // ── Main topic list ──
  return (
    <div className="grammar-screen">
      <div className="screen-header">
        <button className="back-btn grm-back-btn" onClick={() => navigate('/')}>
          <ArrowLeft size={16} /> Back
        </button>
        <h1 className="screen-title grm-screen-title">Grammar</h1>
      </div>

      {/* ── Tenses Overview Chart ── */}
      <div className="grammar-chart-card">
        <button className="grammar-chart-toggle" onClick={() => setShowChart((v) => !v)}>
          <span className="gcc-label">Tenses overview</span>
          <span className="gcc-sub">All Spanish tenses at a glance</span>
          {showChart ? <ChevronUp size={16} className="gcc-chevron" /> : <ChevronDown size={16} className="gcc-chevron" />}
        </button>

        {showChart && (
          <div className="grammar-chart">
            {TENSES_TABLE.map((zone) => (
              <div key={zone.zone} className="gcc-zone">
                <div className="gcc-zone-header" style={{ color: zone.color }}>
                  <span className="gcc-zone-dot" style={{ background: zone.color }} />
                  {ZONE_LABEL[zone.zone]}
                </div>
                <div className="gcc-tense-list">
                  {zone.tenses.map((t) => (
                    <span key={t} className="gcc-tense-chip" style={{ borderColor: zone.color + '40', color: zone.color + 'dd' }}>
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Sections ordered by difficulty ── */}
      {SECTIONS.map((section) => {
        const topics = section.topics.filter((t) => ALL_RULES.some((r) => r.category === t));
        if (!topics.length) return null;
        return (
          <div key={section.id} className="grammar-section">
            <div className="grammar-section-header">
              <span className="grammar-section-dot" style={{ background: section.accent }} />
              <span className="grammar-section-label">{section.label}</span>
              <span className="grammar-section-range">{section.levelRange}</span>
            </div>

            <div className="grammar-topic-list">
              {topics.map((topic) => {
                const rules  = ALL_RULES.filter((r) => r.category === topic);
                const levels = Array.from(new Set(rules.map((r) => r.level)));
                return (
                  <button
                    key={topic}
                    className="grammar-topic-row"
                    onClick={() => { setSelectedTopic(topic); setLevelFilter('all'); }}
                  >
                    <span className="gtr-icon" style={{ background: section.accent + '20', color: section.accent }}>
                      {TOPIC_ICON[topic] ?? <BookOpen size={16} />}
                    </span>
                    <div className="gtr-body">
                      <span className="gtr-title">{topic}</span>
                      <div className="gtr-levels">
                        {levels.map((lvId) => {
                          const lv = LEVELS.find((l) => l.id === lvId);
                          return lv
                            ? <span key={lvId} className="gtr-level-dot" style={{ background: lv.color }} title={lv.shortLabel} />
                            : null;
                        })}
                      </div>
                    </div>
                    <span className="gtr-count">{rules.length}</span>
                    <ChevronRight size={14} className="gtr-arrow" />
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
