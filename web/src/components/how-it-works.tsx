const STEPS = [
  {
    title: "Kiro reads this rulebook",
    text: "The rulebook text on this page is the only source. Each rule becomes a requirement that quotes its line.",
  },
  {
    title: "Every gap becomes a plain question",
    text: "Where the rules say nothing, contradict each other, or can be read two ways, a ghost asks one question with two readings.",
  },
  {
    title: "Kiro plays the rules",
    text: "It plays the rules over thousands of games to test them and count how often each gap comes up.",
  },
  {
    title: "The designer picks",
    text: "The designer picks the reading that becomes a new rule. Nothing is guessed, and the rulebook text is never changed.",
  },
] as const

export function HowItWorks() {
  return (
    <section aria-labelledby="how-it-works" className="border-y border-border py-5">
      <h2 id="how-it-works" className="mb-3 text-sm font-semibold text-muted-foreground">
        How it works
      </h2>
      <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step, index) => (
          <li key={step.title} className="border-l-2 border-border pl-3">
            <p className="text-sm font-semibold">
              <span className="text-muted-foreground">{index + 1}.</span> {step.title}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
