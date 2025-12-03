import React, { useState, useMemo } from 'react';

function App() {
  const [inputText, setInputText] = useState('');
  const [markdownOutput, setMarkdownOutput] = useState('');

  // Contar palabras y caracteres
  const inputStats = useMemo(() => {
    const words = inputText.trim() ? inputText.trim().split(/\s+/).length : 0;
    const chars = inputText.length;
    return { words, chars };
  }, [inputText]);

  const outputStats = useMemo(() => {
    const words = markdownOutput.trim() ? markdownOutput.trim().split(/\s+/).length : 0;
    const chars = markdownOutput.length;
    return { words, chars };
  }, [markdownOutput]);

  // Función principal de conversión a Markdown
  const convertToMarkdown = (text) => {
    if (!text.trim()) return '';

    let lines = text.split('\n');
    let markdown = [];
    let inList = false;
    let listItems = [];

    for (let i = 0; i < lines.length; i++) {
      let line = lines[i].trim();

      // Líneas vacías
      if (line === '') {
        if (inList) {
          markdown.push(formatList(listItems));
          listItems = [];
          inList = false;
        }
        markdown.push('');
        continue;
      }

      // Detectar encabezados (líneas cortas seguidas de línea vacía o al inicio)
      const isShort = line.length < 60;
      const nextLineEmpty = i < lines.length - 1 && lines[i + 1].trim() === '';
      const prevLineEmpty = i === 0 || lines[i - 1].trim() === '';
      
      if (isShort && (nextLineEmpty || prevLineEmpty) && !line.match(/^[-*•]\s/)) {
        if (inList) {
          markdown.push(formatList(listItems));
          listItems = [];
          inList = false;
        }
        markdown.push(`## ${line}`);
        continue;
      }

      // Detectar listas (comienzan con -, *, •, números)
      const listMatch = line.match(/^[-*•]\s+(.+)/) || line.match(/^\d+[.)]\s+(.+)/);
      if (listMatch) {
        if (!inList) {
          inList = true;
        }
        listItems.push(listMatch[1]);
        continue;
      }

      // Si estábamos en una lista y esta línea no es parte de ella
      if (inList) {
        markdown.push(formatList(listItems));
        listItems = [];
        inList = false;
      }

      // Detectar URLs y convertirlas a links
      line = line.replace(/(https?:\/\/[^\s]+)/g, '[$1]($1)');

      // Detectar emails
      line = line.replace(/([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/g, '[$1](mailto:$1)');

      // Detectar texto en negrita (MAYÚSCULAS o **texto**)
      line = line.replace(/\*\*(.+?)\*\*/g, '**$1**');
      
      // Detectar palabras en MAYÚSCULAS completas (probablemente énfasis)
      line = line.replace(/\b([A-Z]{3,})\b/g, '**$1**');

      // Detectar código inline (entre `backticks`)
      line = line.replace(/`([^`]+)`/g, '`$1`');

      // Añadir la línea como párrafo normal
      markdown.push(line);
    }

    // Si terminamos en una lista, añadirla
    if (inList) {
      markdown.push(formatList(listItems));
    }

    return markdown.join('\n\n');
  };

  // Formatear listas
  const formatList = (items) => {
    return items.map(item => `- ${item}`).join('\n');
  };

  // Manejador del botón CREAR
  const handleCreate = () => {
    if (!inputText.trim()) {
      setMarkdownOutput('');
      return;
    }

    try {
      const markdown = convertToMarkdown(inputText);
      setMarkdownOutput(markdown);
    } catch (error) {
      console.error('Error al convertir:', error);
      setMarkdownOutput('❌ Error al convertir el texto. Por favor, inténtalo de nuevo.');
    }
  };

  // Manejador del botón LIMPIAR
  const handleClear = () => {
    setInputText('');
    setMarkdownOutput('');
  };

  // Manejador del botón COPIAR
  const handleCopy = async () => {
    if (!markdownOutput) return;
    
    try {
      await navigator.clipboard.writeText(markdownOutput);
      const btn = document.getElementById('copy-btn');
      const originalText = btn.textContent;
      btn.textContent = '✓ Copiado';
      setTimeout(() => {
        btn.textContent = originalText;
      }, 2000);
    } catch (error) {
      console.error('Error al copiar:', error);
    }
  };

  return (
    <div className="app">
      <div className="background-pattern"></div>
      
      <div className="container">
        <div className="card">
          
          <header className="header">
            <h1 className="title">
              Markdown Formatter
              <span className="author"> by Alex</span>
            </h1>
            <p className="subtitle">
              ✨ Todo ocurre en tu navegador. No guardamos nada.
            </p>
          </header>

          <section className="section">
            <div className="section-header">
              <h2 className="section-title">Texto original</h2>
              <div className="stats">
                <span className="stat">{inputStats.words} palabras</span>
                <span className="stat-separator">•</span>
                <span className="stat">{inputStats.chars} caracteres</span>
              </div>
            </div>
            
            <textarea
              className="textarea textarea-input"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Pega aquí tu texto (email, documento, notas...)"
              rows="10"
            />

            <div className="button-group">
              <button 
                className="btn btn-primary" 
                onClick={handleCreate}
                disabled={!inputText.trim()}
              >
                ✨ Crear
              </button>
              <button 
                className="btn btn-ghost" 
                onClick={handleClear}
                disabled={!inputText && !markdownOutput}
              >
                🗑️ Limpiar
              </button>
              <button 
                id="copy-btn"
                className="btn btn-outline" 
                onClick={handleCopy}
                disabled={!markdownOutput}
              >
                📋 Copiar Markdown
              </button>
            </div>
          </section>

          <section className="section">
            <div className="section-header">
              <h2 className="section-title">Resultado Markdown</h2>
              <div className="stats">
                <span className="stat">{outputStats.words} palabras</span>
                <span className="stat-separator">•</span>
                <span className="stat">{outputStats.chars} caracteres</span>
              </div>
            </div>
            
            <textarea
              className="textarea textarea-output"
              value={markdownOutput}
              readOnly
              placeholder="Aquí aparecerá el Markdown generado..."
              rows="10"
            />
          </section>

        </div>
      </div>

      <style>{`
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
            'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }

        .app {
          min-height: 100vh;
          background: linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%);
          position: relative;
          overflow-x: hidden;
        }

        .background-pattern {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background-image: radial-gradient(circle, #a855f7 1px, transparent 1px);
          background-size: 30px 30px;
          opacity: 0.15;
          pointer-events: none;
          z-index: 0;
        }

        .container {
          position: relative;
          z-index: 1;
          max-width: 900px;
          margin: 0 auto;
          padding: 40px 20px;
        }

        .card {
          background: rgba(255, 255, 255, 0.85);
          backdrop-filter: blur(20px);
          border-radius: 32px;
          padding: 48px;
          box-shadow: 
            0 10px 40px rgba(168, 85, 247, 0.1),
            0 2px 8px rgba(168, 85, 247, 0.05),
            inset 0 1px 0 rgba(255, 255, 255, 0.8);
          border: 1px solid rgba(168, 85, 247, 0.1);
        }

        .header {
          text-align: center;
          margin-bottom: 48px;
        }

        .title {
          font-size: 48px;
          font-weight: 700;
          background: linear-gradient(135deg, #a855f7 0%, #6366f1 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          margin-bottom: 8px;
          line-height: 1.2;
        }

        .author {
          font-size: 28px;
          font-style: italic;
          color: #a855f7;
          font-weight: 400;
        }

        .subtitle {
          font-size: 15px;
          color: #8b5cf6;
          opacity: 0.8;
          max-width: 500px;
          margin: 0 auto;
        }

        .section {
          margin-bottom: 40px;
        }

        .section:last-child {
          margin-bottom: 0;
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
          flex-wrap: wrap;
          gap: 12px;
        }

        .section-title {
          font-size: 18px;
          font-weight: 600;
          color: #6366f1;
        }

        .stats {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          color: #a855f7;
          opacity: 0.7;
        }

        .stat {
          font-weight: 500;
        }

        .stat-separator {
          opacity: 0.5;
        }

        .textarea {
          width: 100%;
          padding: 20px;
          font-size: 15px;
          line-height: 1.7;
          border-radius: 18px;
          border: none;
          resize: vertical;
          font-family: inherit;
          transition: all 0.3s ease;
        }

        .textarea-input {
          background: #f5f3ff;
          box-shadow: 
            inset 4px 4px 12px rgba(168, 85, 247, 0.1),
            inset -2px -2px 8px rgba(255, 255, 255, 0.9);
          color: #4c1d95;
        }

        .textarea-input:focus {
          outline: none;
          box-shadow: 
            inset 4px 4px 12px rgba(168, 85, 247, 0.15),
            inset -2px -2px 8px rgba(255, 255, 255, 0.9),
            0 0 0 3px rgba(168, 85, 247, 0.1);
        }

        .textarea-input::placeholder {
          color: #a78bfa;
          opacity: 0.6;
        }

        .textarea-output {
          background: #faf5ff;
          box-shadow: 
            inset 4px 4px 12px rgba(139, 92, 246, 0.08),
            inset -2px -2px 8px rgba(255, 255, 255, 0.95);
          color: #5b21b6;
          cursor: text;
        }

        .textarea-output::placeholder {
          color: #c4b5fd;
          opacity: 0.7;
        }

        .button-group {
          display: flex;
          gap: 12px;
          margin-top: 20px;
          flex-wrap: wrap;
        }

        .btn {
          padding: 14px 28px;
          font-size: 15px;
          font-weight: 600;
          border: none;
          border-radius: 50px;
          cursor: pointer;
          transition: all 0.3s ease;
          font-family: inherit;
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }

        .btn:disabled {
          opacity: 0.4;
          cursor: not-allowed;
          transform: none !important;
        }

        .btn-primary {
          background: linear-gradient(135deg, #a855f7 0%, #7c3aed 100%);
          color: white;
          box-shadow: 
            0 4px 14px rgba(168, 85, 247, 0.4),
            0 2px 6px rgba(168, 85, 247, 0.3);
        }

        .btn-primary:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 
            0 6px 20px rgba(168, 85, 247, 0.5),
            0 3px 8px rgba(168, 85, 247, 0.4);
        }

        .btn-primary:active:not(:disabled) {
          transform: translateY(0);
        }

        .btn-ghost {
          background: rgba(168, 85, 247, 0.08);
          color: #7c3aed;
          box-shadow: none;
        }

        .btn-ghost:hover:not(:disabled) {
          background: rgba(168, 85, 247, 0.15);
          transform: translateY(-2px);
        }

        .btn-outline {
          background: transparent;
          color: #7c3aed;
          border: 2px solid #a855f7;
          box-shadow: none;
        }

        .btn-outline:hover:not(:disabled) {
          background: rgba(168, 85, 247, 0.08);
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(168, 85, 247, 0.2);
        }

        @media (max-width: 768px) {
          .container {
            padding: 24px 16px;
          }

          .card {
            padding: 32px 24px;
            border-radius: 24px;
          }

          .title {
            font-size: 36px;
          }

          .author {
            font-size: 22px;
          }

          .subtitle {
            font-size: 14px;
          }

          .section-header {
            flex-direction: column;
            align-items: flex-start;
          }

          .button-group {
            flex-direction: column;
          }

          .btn {
            width: 100%;
            justify-content: center;
          }

          .textarea {
            font-size: 14px;
            padding: 16px;
          }
        }

        @media (max-width: 480px) {
          .card {
            padding: 24px 16px;
          }

          .title {
            font-size: 28px;
          }

          .author {
            font-size: 18px;
          }

          .section-title {
            font-size: 16px;
          }

          .stats {
            font-size: 12px;
          }
        }
      `}</style>
    </div>
  );
}

export default App;