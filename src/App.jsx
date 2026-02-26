import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Share2, Zap, RotateCcw, Award, Info } from 'lucide-react';
import confetti from 'canvas-confetti';
import { insertNode, calculateLayout, getNodesAndEdges } from './treeEngine';

const App = () => {
  const [root, setRoot] = useState(null);
  const [nextValue, setNextValue] = useState(generateRandomValue());
  const [score, setScore] = useState(0);
  const [message, setMessage] = useState('');
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });
  const canvasRef = useRef(null);

  function generateRandomValue() {
    return Math.floor(Math.random() * 99) + 1;
  }

  useEffect(() => {
    const updateSize = () => {
      if (canvasRef.current) {
        setCanvasSize({
          width: canvasRef.current.clientWidth,
          height: canvasRef.current.clientHeight,
        });
      }
    };
    window.addEventListener('resize', updateSize);
    updateSize();
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const { nodes, edges } = useMemo(() => {
    if (!root) return { nodes: [], edges: [] };
    calculateLayout(root, canvasSize.width / 2, 80, canvasSize.width / 4);
    return getNodesAndEdges(root);
  }, [root, canvasSize]);

  const handleInsert = () => {
    const newRoot = insertNode(root ? { ...root } : null, nextValue);
    setRoot({ ...newRoot });
    setScore(s => s + 10);
    setNextValue(generateRandomValue());

    if (score > 0 && score % 100 === 0) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#00f2ff', '#7000ff', '#ff007a']
      });
    }
  };

  const resetGame = () => {
    setRoot(null);
    setScore(0);
    setNextValue(generateRandomValue());
    setMessage('Tree Reset');
    setTimeout(() => setMessage(''), 2000);
  };

  return (
    <div className="app-container">
      <header className="header">
        <div className="logo">
          <Share2 className="icon" />
          NUMBTREE <span style={{ fontWeight: 300, fontSize: '0.6em', opacity: 0.6 }}>v1.0</span>
        </div>

        <div className="stats-container">
          <div className="stat-item">
            <span className="stat-label">Precision</span>
            <span className="stat-value">{score}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Nodes</span>
            <span className="stat-value">{nodes.length}</span>
          </div>
        </div>
      </header>

      <main className="game-canvas" ref={canvasRef}>
        <div className="grid-overlay"></div>

        <AnimatePresence>
          {edges.map(edge => (
            <motion.div
              key={edge.id}
              className="edge"
              initial={{ opacity: 0, scaleX: 0 }}
              animate={{
                opacity: 1,
                scaleX: 1,
                left: edge.from.x,
                top: edge.from.y,
                width: Math.sqrt(Math.pow(edge.to.x - edge.from.x, 2) + Math.pow(edge.to.y - edge.from.y, 2)),
                rotate: Math.atan2(edge.to.y - edge.from.y, edge.to.x - edge.from.x) * (180 / Math.PI)
              }}
              exit={{ opacity: 0 }}
            />
          ))}

          {nodes.map(node => (
            <motion.div
              key={node.id}
              className="node"
              layoutId={node.id}
              style={{ left: node.x - 25, top: node.y - 25 }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              whileHover={{ scale: 1.2, zIndex: 10 }}
            >
              {node.value}
            </motion.div>
          ))}
        </AnimatePresence>

        <AnimatePresence>
          {message && (
            <motion.div
              className="message-toast"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              style={{ background: 'var(--primary)', color: 'var(--bg-dark)' }}
            >
              {message}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <div className="controls">
        <div className="next-number-box">
          <span className="stat-label">Next Value</span>
          <div className="next-number">{nextValue}</div>
        </div>

        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={handleInsert}
          className="insert-btn"
        >
          <Zap size={18} style={{ marginRight: 8 }} />
          INSERT VALUE
        </motion.button>

        <button onClick={resetGame} className="reset-btn" style={{ background: 'transparent', border: '1px solid var(--glass-border)', color: 'var(--text-dim)' }}>
          <RotateCcw size={18} />
        </button>
      </div>

      <style>{`
        .grid-overlay {
          position: absolute;
          inset: 0;
          background-image: 
            linear-gradient(var(--glass-border) 1px, transparent 1px),
            linear-gradient(90deg, var(--glass-border) 1px, transparent 1px);
          background-size: 50px 50px;
          opacity: 0.2;
          pointer-events: none;
        }
        .insert-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          min-width: 160px;
        }
      `}</style>
    </div>
  );
};

export default App;
