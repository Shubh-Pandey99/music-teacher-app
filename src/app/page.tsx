import Link from "next/link"
import { ArrowUpRight, Music2 } from "lucide-react"
import { ThemeToggle } from "@/components/layout/theme-toggle"

const lessons = [
    { time: "09:00", name: "Anya Rao", subject: "Piano", progress: 7 },
    { time: "10:15", name: "Kabir Shah", subject: "Guitar", progress: 4 },
    { time: "11:30", name: "Mira Sen", subject: "Voice", progress: 6 },
]

export default function Home() {
    return (
        <div className="mx-auto max-w-7xl px-5 sm:px-10">
            <header className="flex h-20 items-center justify-between">
                <span className="flex items-center gap-2 text-lg font-semibold tracking-tight">
                    <Music2 className="text-primary" /> TeacherPro
                </span>
                <nav className="flex items-center gap-5 text-sm font-medium">
                    <ThemeToggle />
                    <Link href="/login" className="hover:underline">Sign in</Link>
                </nav>
            </header>
            <div className="grid min-h-[calc(100svh-5rem)] items-center gap-14 pt-10 pb-24 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
                <section>
                    <h1 className="font-serif text-[clamp(3.25rem,7vw,6.8rem)] leading-[0.98] tracking-[-0.06em]">
                        Your studio,<br /><em className="text-primary">in rhythm.</em>
                    </h1>
                    <p className="my-8 max-w-md text-lg leading-relaxed text-muted-foreground">
                        Keep your weekly teaching schedule, lesson attendance and student payments together.
                        See who’s due for class and who still owes a fee.
                    </p>
                    <Link href="/signup" className="inline-flex items-center gap-5 rounded-full bg-primary px-6 py-4 font-medium text-primary-foreground hover:opacity-90">
                        Set up your studio <ArrowUpRight size={19} />
                    </Link>
                </section>
                <section className="glass rounded-[2rem] p-5 sm:p-9" aria-label="Example studio schedule">
                    <div className="mb-5 flex items-center justify-between">
                        <h2 className="text-xl font-semibold tracking-tight">Morning lessons</h2>
                        <span className="text-xs text-muted-foreground">Example</span>
                    </div>
                    <div className="piano" aria-hidden="true">
                        {Array.from({ length: 21 }, (_, index) => <i key={index} />)}
                    </div>
                    {lessons.map(lesson => (
                        <div key={lesson.time} className="flex items-center gap-4 border-b py-5 last:border-0 last:pb-0">
                            <span className="text-sm tabular-nums text-muted-foreground">{lesson.time}</span>
                            <div className="grow">
                                <p className="font-medium">{lesson.name}</p>
                                <p className="text-sm text-muted-foreground">{lesson.subject}</p>
                            </div>
                            <div className="text-right text-xs tabular-nums">
                                {lesson.progress} of 8
                                <div className="mt-2 flex gap-1" aria-hidden="true">
                                    {Array.from({ length: 8 }, (_, index) => (
                                        <i key={index} className={`h-4 w-1.5 rounded-full ${index < lesson.progress ? "bg-primary" : "bg-muted"}`} />
                                    ))}
                                </div>
                            </div>
                        </div>
                    ))}
                </section>
            </div>
        </div>
    )
}
