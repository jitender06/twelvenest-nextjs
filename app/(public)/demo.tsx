"use client"
import { useEffect, useState } from "react"
import {
  Pause,
  Plus,
  Orbit,
  BookOpen,
  Camera,
  BatteryFull,
  Signal,
  Wifi,
  CheckCircle2,
  Leaf,
  AudioLines,
  Mountain,
  MessageCircle,
  Handshake,
  Bell,
  Trophy,
  Play,
  Grid2X2,
  ClipboardCheck,
  ArrowLeftRight,
  MessagesSquare,
  Star,
  EllipsisVertical,
  Search,
} from "lucide-react"
import s from "./home.module.css"

const apps = [
  [Leaf, "Sprout", "Maya"],
  [AudioLines, "Soundly", "Arjun"],
  [Mountain, "Trail Notes", "Sam"],
] as const
const navigation = [
  [Grid2X2, "My apps"],
  [ClipboardCheck, "Testing"],
  [ArrowLeftRight, "Swaps"],
  [MessagesSquare, "Community"],
] as const

function MyApps() {
  return (
    <div className={s.sample}>
      <div className={s.subhead}>
        Your apps{" "}
        <span>
          <Plus size={13} /> Add app
        </span>
      </div>
      <div className={s.card}>
        <div className={s.partner}>
          <i className={s.indigo}>
            <Orbit size={22} />
          </i>
          <div>
            Orbit<small>Productivity</small>
          </div>
          <EllipsisVertical size={16} />
        </div>
        <div className={s.stat}>
          <strong>Active testers</strong>
          <span>8 / 12</span>
        </div>
        <div className={s.meter}>
          <i />
        </div>
        <div className={s.faces}>
          {["M", "A", "S", "J"].map((letter) => (
            <span key={letter}>{letter}</span>
          ))}{" "}
          +4 more
        </div>
        <div className={s.meta}>
          Testing access <strong>Google Group</strong>
        </div>
        <div className={s.meta}>
          Listing <b>Recruiting</b>
        </div>
      </div>
      <div className={s.other}>
        <Mountain size={18} /> Peak Journal <small>Draft</small>
      </div>
    </div>
  )
}
function Swaps() {
  return (
    <div className={s.sample}>
      <div className={s.search}>
        <Search size={14} /> Search apps or developers
      </div>
      <div className={s.filters}>
        <b>All</b> Recruiting <span>Live</span>
      </div>
      {(
        [
          [BookOpen, "PageTurn", "Nina", "Books", "6"],
          [Camera, "Frame", "Leo", "Photography", "9"],
        ] as const
      ).map(([Icon, title, name, category, num]) => (
        <div key={name} className={s.listing}>
          <div className={s.partner}>
            <i>
              <Icon size={19} />
            </i>
            <div>
              {title}
              <small>
                {name} · {category}
              </small>
            </div>
          </div>
          <div className={s.stat}>
            {num} / 12 testers <strong>Details</strong>
            <b>Swap</b>
          </div>
        </div>
      ))}
    </div>
  )
}
function Community() {
  return (
    <div className={s.sample}>
      <div className={s.filters}>
        <b>Chats</b> Feedback <span>Developer Hub</span>
      </div>
      <div className={s.search}>
        <Search size={14} /> Search chats
      </div>
      {apps.map(([Icon, name, partner], i) => (
        <div className={s.chat} key={name}>
          <i>
            <Icon size={18} />
          </i>
          <div>
            {partner} · {name}
            <small>
              {
                [
                  "The fix works on my Pixel!",
                  "I’ve joined the group.",
                  "Just sent you a screenshot.",
                ][i]
              }
            </small>
          </div>
          <time>{["9:41", "9:30", "8:52"][i]}</time>
        </div>
      ))}
    </div>
  )
}
export default function Demo() {
  const [screen, setScreen] = useState(0)
  const [playing, setPlaying] = useState(true)
  useEffect(() => {
    if (!playing) return
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    let timer: number | undefined
    function sync() {
      window.clearInterval(timer)
      if (!motion.matches && !document.hidden) {
        timer = window.setInterval(
          () => setScreen((current) => (current + 1) % navigation.length),
          4500,
        )
      }
    }
    sync()
    motion.addEventListener("change", sync)
    document.addEventListener("visibilitychange", sync)
    return () => {
      window.clearInterval(timer)
      motion.removeEventListener("change", sync)
      document.removeEventListener("visibilitychange", sync)
    }
  }, [playing])

  const [done, setDone] = useState([true, false, false])
  const [today, setToday] = useState(false)
  const count = done.filter(Boolean).length
  return (
    <div className={s.stage} role="group" aria-label="TwelveNest app demo with sample apps">
      <svg className={s.sketch} aria-hidden="true" viewBox="0 0 500 540" fill="none">
        <path
          d="M-8 390 C110 372 65 276 29 304 S54 381 99 310 Q118 279 132 240 M351 264 Q432 272 456 180"
          stroke="#7392db"
          strokeDasharray="5 8"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M421 157 L484 112 L466 178 L452 161 L437 171 L438 157Z"
          fill="#fff"
          stroke="#3156c2"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M438 157 L484 112 L452 161 L437 171Z"
          fill="#bcd2ff"
          stroke="#3156c2"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M86 88l-24 -18 M77 110l-33 -5 M103 71l-7 -24"
          stroke="#eab12f"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </svg>
      <div className={s.phone}>
        <div className={s.status} aria-hidden="true">
          9:41
          <i />
          <Signal size={13} />
          <Wifi size={13} />
          <BatteryFull size={16} />
        </div>
        <div key={screen} className={s.panel}>
          <div className={s.phoneTitle}>
            {navigation[screen][1]}
            <span>
              <Trophy size={14} /> 128
            </span>
            <Bell size={18} />
          </div>
          {screen === 0 ? (
            <MyApps />
          ) : screen === 2 ? (
            <Swaps />
          ) : screen === 3 ? (
            <Community />
          ) : (
            <>
              <div className={s.tabs}>
                {["My swaps", "Today"].map((name, i) => (
                  <button
                    key={name}
                    aria-pressed={today === !!i}
                    onClick={() => {
                      setPlaying(false)
                      setToday(!!i)
                    }}
                  >
                    {name}
                  </button>
                ))}
              </div>
              {today ? (
                <div className={s.daily}>
                  <div className={s.progress} aria-live="polite">
                    <strong>{count} of 3 opened</strong>
                    <span>
                      {count === 3 ? "All apps completed for today" : 3 - count + " remaining"}
                    </span>
                    <div>
                      <i style={{ width: (count / 3) * 100 + "%" }} />
                    </div>
                  </div>
                  {apps.map(([Icon, name, partner], i) => (
                    <button
                      key={name}
                      className={s.test}
                      disabled={done[i]}
                      onClick={() => setDone((old) => old.map((v, j) => j === i || v))}
                    >
                      <i>
                        <Icon size={18} />
                      </i>
                      <span>
                        {name}
                        <small>{partner} · Orbit</small>
                      </span>
                      <b>
                        {done[i] ? (
                          <>
                            <CheckCircle2 size={12} />
                            Done
                          </>
                        ) : (
                          <>
                            <Play size={11} fill="currentColor" />
                            Open
                          </>
                        )}
                      </b>
                    </button>
                  ))}
                  {count === 3 && (
                    <button className={s.reset} onClick={() => setDone([true, false, false])}>
                      Reset demo
                    </button>
                  )}
                </div>
              ) : (
                <div className={s.swaps}>
                  <div className={s.search}>
                    <Search size={14} /> Search apps or partners <Star size={14} />
                  </div>
                  <div className={s.card}>
                    <div className={s.partner}>
                      <i>
                        <Leaf size={21} />
                      </i>
                      <div>
                        Sprout <b>Active</b>
                        <small>Swapping with Maya</small>
                      </div>
                      <Star size={15} />
                      <EllipsisVertical size={16} />
                    </div>
                    <div className={s.activity}>
                      <div>
                        <strong>14-day activity</strong>Day 8 of 14
                      </div>
                      {["You", "Maya"].map((name, i) => (
                        <div key={name}>
                          <div>
                            {name}
                            <span>{i || done[0] ? 8 : 7}/14 days</span>
                          </div>
                          <div className={s.grid}>
                            {Array.from({ length: 14 }, (_, j) => (
                              <i
                                key={j}
                                data-filled={j < 7 || (j === 7 && (!!i || done[0]))}
                                style={{ animationDelay: j * 65 + "ms" }}
                              />
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                    <button
                      className={s.launch}
                      onClick={() => {
                        setPlaying(false)
                        setToday(true)
                      }}
                    >
                      View today’s tests <ArrowLeftRight size={14} />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
        <div className={s.nav} role="group" aria-label="Preview screens">
          {navigation.map(([Icon, label], index) => (
            <button
              key={label}
              aria-pressed={screen === index}
              onClick={() => {
                setPlaying(false)
                setScreen(index)
              }}
            >
              <Icon size={18} />
              {label}
            </button>
          ))}
        </div>
      </div>
      <button
        className={s.pause}
        onClick={() => setPlaying((v) => !v)}
        aria-label={playing ? "Pause preview" : "Play preview"}
      >
        {playing ? <Pause size={16} /> : <Play size={16} />}
      </button>
      <div className={s.match} aria-hidden="true">
        <Handshake size={22} /> Swap accepted
      </div>
      <div className={s.reply} aria-hidden="true">
        <MessageCircle size={21} />
        <div>
          <b>New feedback</b>
          <span>“The fix works on my Pixel!”</span>
        </div>
      </div>
    </div>
  )
}
