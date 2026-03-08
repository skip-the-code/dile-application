import { useNavigate } from 'react-router-dom';
import { ArrowLeft, MessageCircle, Lock } from 'lucide-react';
import { CONVERSATION_TOPICS } from '../../core/conversation/topics';
import { LEVELS } from '../../core/vocab/levels';
import './Conversation.css';

export function ConversationPicker() {
  const navigate = useNavigate();

  return (
    <div className="conv-screen">
      <div className="screen-header">
        <button className="back-btn" onClick={() => navigate('/')}>
          <ArrowLeft size={16} /> Back
        </button>
        <h1 className="screen-title">Conversation</h1>
      </div>

      <p className="conv-intro">
        Practice real conversations. The app plays the other side — you respond by speaking or typing.
      </p>

      <div className="conv-topic-grid">
        {CONVERSATION_TOPICS.map((topic) => {
          const lv = LEVELS.find((l) => l.id === topic.level)!;
          return (
            <button
              key={topic.id}
              className="conv-topic-card"
              onClick={() => navigate('/conversation/session', { state: { topic } })}
            >
              <div className="conv-topic-header">
                <span className="conv-topic-icon"><MessageCircle size={18} /></span>
                <span
                  className="conv-topic-level"
                  style={{ background: lv.color + '22', color: lv.color }}
                >
                  {lv.shortLabel}
                </span>
              </div>
              <p className="conv-topic-title">{topic.titleEs}</p>
              <p className="conv-topic-title-en">{topic.title}</p>
              <p className="conv-topic-desc">{topic.description}</p>
              <p className="conv-topic-turns">{topic.prompts.length} exchanges</p>
            </button>
          );
        })}

        {/* Coming soon placeholder */}
        <div className="conv-topic-card conv-topic-soon">
          <div className="conv-topic-header">
            <span className="conv-topic-icon"><Lock size={16} /></span>
          </div>
          <p className="conv-topic-title">More topics</p>
          <p className="conv-topic-desc">Additional conversation topics coming soon</p>
        </div>
      </div>
    </div>
  );
}
