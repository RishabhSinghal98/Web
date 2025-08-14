import React, { useEffect, useRef, useState } from 'react';
import { Heart, Play, Pause, Mail } from 'lucide-react';

// Personalization constants
const HER_NAME = 'Sarah';
const MY_NAME = 'Alex';
const INTRO_LINES = [
  `Hey ${HER_NAME}…`,
  "I have something to tell you.",
  "From the bottom of my heart — I'm sorry."
];

// Timeline memories with images
const MEMORIES = [
  {
    text: "That first time we laughed over something silly and couldn't stop",
    image: "https://images.pexels.com/photos/1024993/pexels-photo-1024993.jpeg?auto=compress&cs=tinysrgb&w=300&h=200&fit=crop"
  },
  {
    text: "The way you look at the sunset — and I look at you",
    image: "https://images.pexels.com/photos/1157557/pexels-photo-1157557.jpeg?auto=compress&cs=tinysrgb&w=300&h=200&fit=crop"
  },
  {
    text: "Your texts that make even tough days feel easy",
    image: "https://images.pexels.com/photos/1416530/pexels-photo-1416530.jpeg?auto=compress&cs=tinysrgb&w=300&h=200&fit=crop"
  },
  {
    text: "Dancing in the kitchen while cooking together",
    image: "https://images.pexels.com/photos/1024960/pexels-photo-1024960.jpeg?auto=compress&cs=tinysrgb&w=300&h=200&fit=crop"
  },
  {
    text: "Your sleepy smile in the morning light",
    image: "https://images.pexels.com/photos/1024967/pexels-photo-1024967.jpeg?auto=compress&cs=tinysrgb&w=300&h=200&fit=crop"
  }
];

function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [typedText, setTypedText] = useState('');
  const [currentLine, setCurrentLine] = useState(0);
  const [currentChar, setCurrentChar] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showForgiveness, setShowForgiveness] = useState(false);
  const [hoveredMemory, setHoveredMemory] = useState(null);
  
  const audioRef = useRef(null);
  const canvasRef = useRef(null);
  const confettiRef = useRef([]);
  const petalsRef = useRef([]);

  // Typing effect
  useEffect(() => {
    if (currentLine >= INTRO_LINES.length) return;
    
    const line = INTRO_LINES[currentLine];
    const timer = setTimeout(() => {
      if (currentChar < line.length) {
        setTypedText(prev => prev + line[currentChar]);
        setCurrentChar(prev => prev + 1);
      } else {
        setTimeout(() => {
          setTypedText(prev => prev + '\n');
          setCurrentLine(prev => prev + 1);
          setCurrentChar(0);
        }, 800);
      }
    }, 80);

    return () => clearTimeout(timer);
  }, [currentChar, currentLine]);

  // Canvas animations
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let animationId;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Petal class
    class Petal {
      constructor() {
        this.reset(true);
      }

      reset(spawnBottom = false) {
        this.x = Math.random() * canvas.width;
        this.y = spawnBottom ? canvas.height + Math.random() * 40 : -20 - Math.random() * canvas.height * 0.6;
        this.size = 10 + Math.random() * 16;
        this.speed = 0.3 + Math.random() * 0.7;
        this.phase = Math.random() * Math.PI * 2;
        this.rotate = Math.random() * Math.PI * 2;
        this.spin = (Math.random() - 0.5) * 0.02;
        this.alpha = 0.7 + Math.random() * 0.3;
      }

      update() {
        this.y += this.speed;
        this.x += Math.sin(this.phase += 0.01) * 0.6;
        this.rotate += this.spin;
        if (this.y > canvas.height + 40) this.reset();
      }

      draw() {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotate);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(this.size * 0.6, -this.size * 0.2, 0, -this.size);
        ctx.quadraticCurveTo(-this.size * 0.6, -this.size * 0.2, 0, 0);
        ctx.fillStyle = 'rgba(255, 182, 193, 0.9)';
        ctx.fill();
        ctx.restore();
      }
    }

    // Initialize petals
    for (let i = 0; i < 36; i++) {
      petalsRef.current.push(new Petal());
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Draw petals
      petalsRef.current.forEach(petal => {
        petal.update();
        petal.draw();
      });

      // Draw confetti
      confettiRef.current.forEach((confetti, index) => {
        confetti.life--;
        confetti.vy += confetti.g;
        confetti.x += confetti.vx;
        confetti.y += confetti.vy;
        
        ctx.fillStyle = confetti.color;
        ctx.fillRect(confetti.x, confetti.y, confetti.size, confetti.size);
        
        if (confetti.life <= 0 || confetti.y > canvas.height + 20) {
          confettiRef.current.splice(index, 1);
        }
      });

      animationId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationId);
    };
  }, [showIntro]);

  const createConfetti = (x, y) => {
    for (let i = 0; i < 80; i++) {
      confettiRef.current.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 6,
        vy: -Math.random() * 6 - 2,
        g: 0.12 + Math.random() * 0.05,
        life: 90 + Math.random() * 40,
        size: 4 + Math.random() * 6,
        color: `hsl(${Math.floor(340 + Math.random() * 40)}, 90%, ${60 + Math.random() * 20}%)`
      });
    }
  };

  const handleForgive = (e) => {
    const rect = e.target.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + window.scrollY;
    createConfetti(x, y);
    setShowForgiveness(true);
  };

  const handleMusic = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play().catch(console.log);
      }
      setIsPlaying(!isPlaying);
    }
  };

  return (
    <div className="min-h-screen relative overflow-x-hidden">
      {/* Custom Styles */}
      <style jsx>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;600;700&family=Dancing+Script:wght@600;700&display=swap');
        
        :root {
          --bg-grad: radial-gradient(1200px 600px at 10% -10%, rgba(255,182,193,0.45), transparent 60%),
                     radial-gradient(1200px 600px at 90% 110%, rgba(255,192,203,0.35), transparent 60%),
                     linear-gradient(120deg, #ffe6ee, #fff0f4);
          --card: #ffffff;
          --ink: #2b2b2b;
          --soft: #ffcad4;
          --accent: #ff4d6d;
          --accent-dark: #e63956;
          --glass: rgba(255,255,255,0.45);
        }

        body {
          font-family: 'Poppins', system-ui, -apple-system, sans-serif;
          background: var(--bg-grad);
          color: var(--ink);
        }

        .hearts-bg {
          position: fixed;
          inset: 0;
          pointer-events: none;
          z-index: 0;
          overflow: hidden;
        }

        .floating-heart {
          position: absolute;
          opacity: 0.25;
          animation: floatUp linear infinite;
          font-size: 20px;
        }

        @keyframes floatUp {
          0% { transform: translateY(100vh) scale(0.8) rotate(0deg); opacity: 0; }
          10% { opacity: 0.3; }
          100% { transform: translateY(-10vh) scale(1.2) rotate(15deg); opacity: 0; }
        }

        .glass-card {
          background: var(--glass);
          border: 1px solid rgba(255,255,255,0.6);
          border-radius: 24px;
          backdrop-filter: blur(8px);
          box-shadow: 0 8px 30px rgba(0,0,0,0.06);
        }

        .handwritten {
          font-family: 'Dancing Script', cursive;
        }

        .timeline-thread {
          position: relative;
          padding-left: 60px;
        }

        .timeline-thread::before {
          content: '';
          position: absolute;
          left: 30px;
          top: 0;
          bottom: 0;
          width: 2px;
          background: linear-gradient(to bottom, #ff8fa3, #ffb3c1);
          border-radius: 1px;
        }

        .timeline-item {
          position: relative;
          margin-bottom: 40px;
          padding: 20px;
          background: rgba(255,255,255,0.7);
          border-radius: 16px;
          border: 1px solid rgba(0,0,0,0.05);
          transition: all 0.3s ease;
        }

        .timeline-item:hover {
          transform: translateX(8px);
          box-shadow: 0 12px 40px rgba(255,77,109,0.15);
        }

        .timeline-heart {
          position: absolute;
          left: -45px;
          top: 50%;
          transform: translateY(-50%);
          width: 30px;
          height: 30px;
          background: linear-gradient(45deg, #ff4d6d, #ff8fa3);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-size: 16px;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 4px 12px rgba(255,77,109,0.35);
          z-index: 10;
        }

        .timeline-heart:hover {
          transform: translateY(-50%) scale(1.2);
          box-shadow: 0 8px 20px rgba(255,77,109,0.5);
        }

        .memory-tooltip {
          position: absolute;
          left: -200px;
          top: -120px;
          width: 200px;
          height: 120px;
          background: white;
          border-radius: 12px;
          box-shadow: 0 12px 40px rgba(0,0,0,0.15);
          overflow: hidden;
          opacity: 0;
          transform: scale(0.8) translateY(10px);
          transition: all 0.3s ease;
          pointer-events: none;
          z-index: 20;
        }

        .memory-tooltip.show {
          opacity: 1;
          transform: scale(1) translateY(0);
        }

        .memory-tooltip::after {
          content: '';
          position: absolute;
          bottom: -8px;
          left: 50%;
          transform: translateX(-50%);
          width: 0;
          height: 0;
          border-left: 8px solid transparent;
          border-right: 8px solid transparent;
          border-top: 8px solid white;
        }

        .memory-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .beating-heart {
          animation: heartbeat 0.8s ease-in-out infinite alternate;
        }

        @keyframes heartbeat {
          0% { transform: scale(1); }
          100% { transform: scale(1.06); }
        }
      `}</style>

      {/* Floating Hearts Background */}
      <div className="hearts-bg">
        {Array.from({ length: 26 }, (_, i) => (
          <div
            key={i}
            className="floating-heart"
            style={{
              left: `${Math.random() * 100}vw`,
              fontSize: `${12 + Math.random() * 28}px`,
              animationDuration: `${10 + Math.random() * 14}s`,
              animationDelay: `${-Math.random() * 24}s`
            }}
          >
            ❤
          </div>
        ))}
      </div>

      {/* Canvas for Effects */}
      <canvas
        ref={canvasRef}
        className="fixed inset-0 pointer-events-none z-10"
      />

      {/* Intro Screen */}
      {showIntro && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-white/60 backdrop-blur-md">
          <div className="glass-card p-8 max-w-2xl mx-4 text-center">
            <div 
              className="handwritten text-4xl md:text-6xl text-red-600 mb-6 min-h-[120px] whitespace-pre-line"
              style={{ color: 'var(--accent-dark)' }}
            >
              {typedText}
            </div>
            <button
              onClick={() => setShowIntro(false)}
              className="bg-gradient-to-r from-red-400 to-pink-400 text-white px-8 py-4 rounded-full font-bold hover:shadow-lg hover:-translate-y-1 transition-all duration-200"
            >
              Open my heart ❤
            </button>
            <div className="mt-4 text-sm text-gray-600">
              Turn on sound for a little surprise ♫
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="relative z-20 pt-20 pb-8 px-6 text-center">
        <h1 className="text-4xl md:text-6xl font-bold mb-4 text-pink-700">
          I'm sorry, <span className="text-red-600">{HER_NAME}</span> ❤
        </h1>
        <p className="text-gray-600 text-lg max-w-2xl mx-auto mb-8">
          I messed up. But my feelings for you are true, and I hope this little page shows it.
        </p>
        <div className="beating-heart">
          <div 
            className="relative inline-block cursor-pointer group"
            onMouseEnter={() => setHoveredMemory('main-heart')}
            onMouseLeave={() => setHoveredMemory(null)}
          >
            <Heart className="w-28 h-28 mx-auto text-red-500 fill-current transition-transform duration-300 group-hover:scale-110" />
            
            {/* Heart hover image tooltip */}
            <div className={`absolute left-1/2 top-0 transform -translate-x-1/2 -translate-y-full mb-4 w-64 h-40 bg-white rounded-xl shadow-2xl overflow-hidden transition-all duration-300 pointer-events-none z-30 ${
              hoveredMemory === 'main-heart' ? 'opacity-100 scale-100 -translate-y-full' : 'opacity-0 scale-90 -translate-y-3/4'
            }`}>
              <img
                src="https://images.pexels.com/photos/1024967/pexels-photo-1024967.jpeg?auto=compress&cs=tinysrgb&w=400&h=250&fit=crop"
                alt="A moment of love"
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-3">
                <p className="text-white text-sm font-medium">A moment that means everything ❤</p>
              </div>
              {/* Arrow pointing down to heart */}
              <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-full">
                <div className="w-0 h-0 border-l-8 border-r-8 border-t-8 border-l-transparent border-r-transparent border-t-white"></div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-20 max-w-4xl mx-auto px-6 space-y-8">
        {/* Apology Letter */}
        <section className="glass-card p-8">
          <h2 className="handwritten text-3xl md:text-4xl text-pink-700 mb-4">
            Dear {HER_NAME},
          </h2>
          <p className="text-lg leading-relaxed mb-4">
            I'm truly sorry for <em>what happened</em>. I should have listened better and understood your feelings.
            You matter to me more than my ego or an argument. If I could turn back time, I would choose your smile, every single time.
          </p>
          <p className="text-lg leading-relaxed mb-6">
            Thank you for being you — kind, strong, beautiful. I'll do better, I promise.
          </p>
          <p className="handwritten text-2xl text-pink-700">
            With all my heart, <br />
            — {MY_NAME}
          </p>
        </section>

        {/* Cute Highlights Grid */}
        <div className="grid md:grid-cols-3 gap-6">
          <div className="glass-card p-6">
            <h3 className="text-xl font-semibold text-pink-700 mb-3">What I adore about you</h3>
            <ul className="space-y-2 text-gray-700">
              <li>• Your laugh that makes everything brighter</li>
              <li>• Your patience (especially with me)</li>
              <li>• Your heart — the most beautiful part of you</li>
            </ul>
          </div>
          <div className="glass-card p-6">
            <h3 className="text-xl font-semibold text-pink-700 mb-3">My promise</h3>
            <ul className="space-y-2 text-gray-700">
              <li>• To listen without interrupting</li>
              <li>• To speak with kindness, not impulse</li>
              <li>• To choose <strong>us</strong>, always</li>
            </ul>
          </div>
          <div className="glass-card p-6">
            <h3 className="text-xl font-semibold text-pink-700 mb-3">A tiny poem</h3>
            <p className="text-gray-700 leading-relaxed">
              Petals may fall, but roots remain —<br />
              Forgive me once, we'll bloom again. 🌸
            </p>
          </div>
        </div>

        {/* Interactive Timeline */}
        <section className="glass-card p-8">
          <h3 className="text-2xl font-semibold text-pink-700 mb-8 text-center">
            Little moments I cherish
          </h3>
          <div className="timeline-thread">
            {MEMORIES.map((memory, index) => (
              <div key={index} className="timeline-item">
                <div
                  className="timeline-heart"
                  onMouseEnter={() => setHoveredMemory(index)}
                  onMouseLeave={() => setHoveredMemory(null)}
                >
                  <Heart className="w-4 h-4 fill-current" />
                  <div className={`memory-tooltip ${hoveredMemory === index ? 'show' : ''}`}>
                    <img
                      src={memory.image}
                      alt={`Memory ${index + 1}`}
                      className="memory-image"
                    />
                  </div>
                </div>
                <p className="text-gray-700 leading-relaxed">{memory.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Final CTA */}
        <section className="glass-card p-8 text-center">
          {!showForgiveness ? (
            <>
              <h2 className="handwritten text-3xl md:text-4xl text-pink-700 mb-4">
                Can I earn your forgiveness?
              </h2>
              <p className="text-gray-700 mb-6">
                If your heart says yes, press the button below. If not yet, I'll be here, trying better. 💗
              </p>
              <div className="flex flex-wrap gap-4 justify-center">
                <button
                  onClick={handleForgive}
                  className="bg-gradient-to-r from-red-400 to-pink-400 text-white px-8 py-4 rounded-full font-bold hover:shadow-lg hover:-translate-y-1 transition-all duration-200"
                >
                  Yes, I forgive you
                </button>
                <button
                  onClick={() => window.location.href = 'mailto:you@example.com?subject=Can%20we%20talk%3F&body=I%27m%20sorry%20and%20listening.'}
                  className="bg-white text-pink-700 border-2 border-pink-300 px-8 py-4 rounded-full font-bold hover:bg-pink-50 transition-all duration-200"
                >
                  Let's talk
                </button>
              </div>
            </>
          ) : (
            <>
              <h2 className="handwritten text-3xl md:text-4xl text-pink-700 mb-4">
                Thank you, {HER_NAME} ❤
              </h2>
              <p className="text-gray-700">
                I'll make it up to you. Ice cream date? Or your pick. I'm all ears. 🍦
              </p>
            </>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-20 text-center py-16 text-gray-500">
        Made with ❤ just for you.
      </footer>

      {/* Music Control */}
      <div className="fixed bottom-4 right-4 z-30 bg-white/75 backdrop-blur-sm border border-gray-200 rounded-full px-4 py-2 flex items-center gap-3 shadow-lg">
        <span className="text-sm text-gray-700">Music</span>
        <button
          onClick={handleMusic}
          className="bg-pink-200 text-pink-700 p-2 rounded-full hover:bg-pink-300 transition-colors"
        >
          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
        </button>
        <audio ref={audioRef} loop preload="none">
          <source src="/assets/music.mp3" type="audio/mpeg" />
        </audio>
      </div>
    </div>
  );
}

export default App;