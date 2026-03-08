import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Upload } from 'lucide-react';
import type { Deck } from '../../core/types';
import { parseCSV } from '../../core/csv';
import { Button } from '../../components/Button';
import './Import.css';

interface Props {
  onImport: (deck: Deck) => void;
}

export function ImportScreen({ onImport }: Props) {
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [dragging, setDragging] = useState(false);

  const processFile = (file: File) => {
    if (!file.name.endsWith('.csv')) {
      setStatus({ type: 'error', message: 'Please upload a .csv file.' });
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const result = parseCSV(text);
      if ('error' in result) {
        setStatus({ type: 'error', message: result.error });
      } else {
        onImport(result);
        setStatus({ type: 'success', message: `Imported ${result.length} cards!` });
      }
    };
    reader.readAsText(file);
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  return (
    <div className="import-screen">
      <div className="screen-header">
        <button className="back-btn" onClick={() => navigate('/')}><ArrowLeft size={16} /> Back</button>
        <h1 className="screen-title">Import CSV</h1>
      </div>

      <div
        className={`drop-zone ${dragging ? 'drop-zone-active' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileRef.current?.click()}
      >
        <div className="drop-icon"><Upload size={32} strokeWidth={1.5} /></div>
        <p className="drop-text">Drop your CSV here, or <span className="drop-link">browse</span></p>
        <p className="drop-hint">Two columns: Spanish + English (header row optional)</p>
        <input ref={fileRef} type="file" accept=".csv" style={{ display: 'none' }} onChange={handleFile} />
      </div>

      {status && (
        <div className={`import-status ${status.type === 'success' ? 'status-ok' : 'status-err'}`}>
          {status.type === 'success' ? '✓' : '✗'} {status.message}
        </div>
      )}

      {status?.type === 'success' && (
        <Button size="lg" onClick={() => navigate('/practice')}>
          Start practice →
        </Button>
      )}

      <div className="import-example">
        <p className="example-title">CSV format example</p>
        <pre className="example-code">{`spanish,english\nel perro,the dog\nla casa,the house\nbuscar,to look for`}</pre>
      </div>
    </div>
  );
}
