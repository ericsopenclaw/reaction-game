import { useState, useEffect, useCallback } from 'react'

const TOTAL_ROUNDS = 5

function getRating(ms) {
  if (ms < 150) return { stars: '⚡', text: '閃電俠！你是人類嗎？', color: '#ff6b6b' }
  if (ms < 200) return { stars: '🔥', text: '超級快！運動員水準！', color: '#ffa502' }
  if (ms < 250) return { stars: '👍', text: '很快！反應不錯！', color: '#2ed573' }
  if (ms < 300) return { stars: '😊', text: '還可以，多練習會更好', color: '#7bed9f' }
  if (ms < 400) return { stars: '😅', text: '普通人的速度～', color: '#70a1ff' }
  return { stars: '🐢', text: '慢吞吞～再按快一點！', color: '#a4b0be' }
}

function getPhaseText(phase, waitTime) {
  if (phase === 'waiting') return `待機中... 耐心等\n（${Math.ceil(waitTime / 1000)} 秒後變色）`
  if (phase === 'ready') return '🔴 準備好了！'
  if (phase === 'click') return '🟢 點我！快！'
  if (phase === 'tooEarly') return '❌ 太急了！等綠色再點！'
  if (phase === 'result') return ''
  return ''
}

export default function App() {
  const [phase, setPhase] = useState('idle') // idle, waiting, ready, click, tooEarly, result
  const [round, setRound] = useState(0)
  const [times, setTimes] = useState([])
  const [startTime, setStartTime] = useState(null)
  const [waitTime, setWaitTime] = useState(0)
  const [lastResult, setLastResult] = useState(null)
  const [countdown, setCountdown] = useState(null)
  const [countdownStart, setCountdownStart] = useState(null)

  const startGame = useCallback(() => {
    setPhase('countdown')
    setRound(1)
    setTimes([])
    setLastResult(null)
    setCountdown(3)
    setCountdownStart(Date.now())
  }, [])

  // Countdown logic
  useEffect(() => {
    if (phase !== 'countdown') return
    const elapsed = Date.now() - countdownStart
    const current = 3 - Math.floor(elapsed / 1000)
    if (current !== countdown && current > 0) setCountdown(current)
    if (elapsed >= 3000) {
      setPhase('waiting')
      setWaitTime(2000 + Math.random() * 3000)
      setStartTime(Date.now())
    } else {
      const timer = setTimeout(() => {
        const newVal = 3 - Math.floor((Date.now() - countdownStart) / 1000)
        if (newVal !== countdown) setCountdown(newVal > 0 ? newVal : 0)
      }, 100)
      return () => clearTimeout(timer)
    }
  }, [phase, countdown, countdownStart])

  // Waiting phase - random delay before green
  useEffect(() => {
    if (phase !== 'waiting') return
    const elapsed = Date.now() - startTime
    const remaining = waitTime - elapsed
    if (remaining <= 0) {
      setPhase('click')
      setStartTime(Date.now())
    }
  }, [phase, startTime, waitTime])

  const handleClick = useCallback(() => {
    if (phase === 'idle' || phase === 'result') {
      startGame()
    } else if (phase === 'waiting') {
      setPhase('tooEarly')
      setLastResult('tooEarly')
    } else if (phase === 'click') {
      const elapsed = Date.now() - startTime
      const newTimes = [...times, elapsed]
      setTimes(newTimes)
      setLastResult(elapsed)
      if (round >= TOTAL_ROUNDS) {
        setPhase('result')
      } else {
        setRound(r => r + 1)
        setPhase('countdown')
        setCountdown(3)
        setCountdownStart(Date.now())
      }
    } else if (phase === 'tooEarly') {
      setPhase('countdown')
      setCountdown(3)
      setCountdownStart(Date.now())
    } else if (phase === 'countdown') {
      // Allow clicking during countdown to restart
      startGame()
    }
  }, [phase, startTime, times, round, waitTime, startGame])

  const avg = times.length > 0 ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : 0
  const best = times.length > 0 ? Math.min(...times) : 0
  const rating = avg > 0 ? getRating(avg) : null

  const bgColor = phase === 'click' ? '#2ed573'
    : phase === 'tooEarly' ? '#ff4757'
    : phase === 'idle' ? '#1e272e'
    : '#2f3542'

  return (
    <div
      onClick={handleClick}
      style={{
        minHeight: '100vh',
        background: bgColor,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: "'Noto Sans TC', system-ui, sans-serif",
        transition: 'background 0.2s ease',
        cursor: 'pointer',
        userSelect: 'none',
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;700;900&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
      `}</style>

      <div style={{ textAlign: 'center', color: '#fff' }}>
        {/* Title */}
        <h1 style={{ fontSize: '2.5rem', fontWeight: 900, marginBottom: '0.5rem', letterSpacing: '2px' }}>
          ⚡ 反應力測試
        </h1>
        <p style={{ fontSize: '1rem', opacity: 0.7, marginBottom: '2rem' }}>點擊畫面挑戰你的反應速度！</p>

        {/* Phase Content */}
        {phase === 'idle' && (
          <div>
            <div style={{ fontSize: '5rem', marginBottom: '1rem' }}>🎯</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>準備好了嗎？</div>
            <div style={{ fontSize: '1rem', opacity: 0.7, marginTop: '0.5rem' }}>點擊任意處開始</div>
          </div>
        )}

        {phase === 'countdown' && (
          <div>
            <div style={{ fontSize: '6rem', fontWeight: 900, animation: 'pulse 1s infinite' }}>
              {countdown > 0 ? countdown : 'GO!'}
            </div>
            <div style={{ fontSize: '1rem', opacity: 0.7, marginTop: '1rem' }}>
              第 {round} / {TOTAL_ROUNDS} 回合
            </div>
          </div>
        )}

        {phase === 'waiting' && (
          <div>
            <div style={{ fontSize: '1.2rem', opacity: 0.7, marginBottom: '1rem' }}>
              等待變色...
            </div>
            <div style={{ fontSize: '4rem' }}>👀</div>
          </div>
        )}

        {phase === 'click' && (
          <div>
            <div style={{ fontSize: '4rem', fontWeight: 900, animation: 'bounce 0.5s infinite' }}>
              點！
            </div>
            <div style={{ fontSize: '1rem', opacity: 0.7, marginTop: '0.5rem' }}>
              第 {round} / {TOTAL_ROUNDS} 回合
            </div>
          </div>
        )}

        {phase === 'tooEarly' && (
          <div>
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>😅</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 700 }}>太心急了！</div>
            <div style={{ fontSize: '1rem', opacity: 0.7, marginTop: '0.5rem' }}>等綠色再點～ 點擊重新挑戰</div>
          </div>
        )}

        {/* Results */}
        {phase === 'result' && (
          <div>
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>{rating?.stars}</div>
            <div style={{ fontSize: '2rem', fontWeight: 900, color: rating?.color, marginBottom: '0.5rem' }}>
              {rating?.text}
            </div>
            <div style={{ fontSize: '3rem', fontWeight: 900, margin: '1rem 0' }}>
              {avg} <span style={{ fontSize: '1.5rem' }}>ms</span>
            </div>
            <div style={{ fontSize: '1rem', opacity: 0.7, marginBottom: '1.5rem' }}>
              最快：{best}ms · 共 {TOTAL_ROUNDS} 回合
            </div>
            <div style={{
              background: 'rgba(255,255,255,0.1)',
              borderRadius: '12px',
              padding: '1rem',
              marginBottom: '1rem',
              maxWidth: '300px',
              margin: '0 auto 1rem',
            }}>
              {times.map((t, i) => (
                <div key={i} style={{ fontSize: '0.9rem', marginBottom: '4px', opacity: 0.8 }}>
                  第{i + 1}回合：<strong>{t}ms</strong>
                </div>
              ))}
            </div>
            <div style={{ fontSize: '1rem', opacity: 0.7 }}>點擊任意處再玩一次</div>
          </div>
        )}

        {/* Last result flash */}
        {lastResult && lastResult !== 'tooEarly' && phase !== 'result' && (
          <div style={{
            marginTop: '2rem',
            fontSize: '2rem',
            fontWeight: 700,
          }}>
            {lastResult}ms
          </div>
        )}
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.1); }
        }
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
      `}</style>
    </div>
  )
}
