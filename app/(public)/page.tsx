import Link from "next/link"
import { ArrowDown, ArrowUpRight, Plus, MessagesSquare, CalendarCheck, Users } from "lucide-react"
import Demo from "./demo"
import s from "./home.module.css"

const steps = [
  [
    Users,
    "Find a partner",
    "List your Android app and browse other developers’ apps. Send a request when you find one you’d like to test.",
  ],
  [
    CalendarCheck,
    "Test each other’s apps",
    "Follow your partner’s opt-in and installation steps. Open Today to see which apps still need a check-in.",
  ],
  [
    MessagesSquare,
    "Share what you found",
    "Send private feedback with screenshots. Use chat to ask questions and follow up on fixes.",
  ],
] as const
const questions = [
  [
    "Can I look around before signing in?",
    "Yes. Browse apps as a guest, then sign in with Google to list your own app, send requests and chat with partners.",
  ],
  [
    "What do I need to list my app?",
    "Have your Google Play testing link ready, along with the instructions testers need to join your Google Group or email list.",
  ],
  [
    "Who can see my feedback?",
    "Feedback goes to the app’s developer in a private thread. You can add up to three screenshots to show what you found.",
  ],
  [
    "Does a check-in count as Google Play opt-in?",
    "No. Check-ins are self-reported. TwelveNest cannot verify continuous Google Play opt-in or guarantee production access.",
  ],
]
export default function Home() {
  return (
    <main className={s.home}>
      <section className={s.hero}>
        <div className={s.wrap}>
          <div className={s.copy}>
            <div className={s.kicker}>
              <span /> Android closed testing
            </div>
            <h1>
              Find your next
              <br />
              <em>
                test partner.
                <svg aria-hidden="true" viewBox="0 0 400 25" preserveAspectRatio="none">
                  <path d="M5 21 Q140 -6 394 13" />
                </svg>
              </em>
            </h1>
            <p>
              Meet Android developers who’ll test your app while you test theirs. Track daily
              progress and swap feedback before you launch.
            </p>
            <div className={s.actions}>
              <a href="#how">
                How it works <ArrowDown size={18} />
              </a>
              <Link href="/support">
                Get support <ArrowUpRight size={17} />
              </Link>
            </div>
          </div>
          <Demo />
        </div>
      </section>
      <section id="how" className={s.steps}>
        <div className={s.kicker}>How it works</div>
        <h2>From first request to feedback.</h2>
        <ol>
          {steps.map(([Icon, title, body], i) => (
            <li key={title}>
              <div>
                <Icon size={26} /> <span>0{i + 1}</span>
              </div>
              <h3>{title}</h3>
              <p>{body}</p>
            </li>
          ))}
        </ol>
      </section>
      <section id="faq" className={s.faq}>
        <div>
          <h2>Common questions</h2>
          <Link href="/support">
            Ask the team <ArrowUpRight size={17} />
          </Link>
        </div>
        <div>
          {questions.map(([q, a]) => (
            <details key={q}>
              <summary>
                {q}
                <Plus size={20} />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>
    </main>
  )
}
