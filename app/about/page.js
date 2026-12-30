import Card from "@/components/Card";

export const metadata = { title: "About" };

export default function AboutPage() {
  return (
    <section aria-labelledby="about-title" className="flex flex-col gap-6">
      <h1 id="about-title" className="sticker self-start text-4xl">About</h1>
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <h2 className="font-display text-2xl">What is Ninja Rush?</h2>
          <p className="mt-2">
            An endless runner built as a university web project. The ninja runs by itself. You
            time the jumps and ducks, and the score grows with every metre.
          </p>
        </Card>
        <Card>
          <h2 className="font-display text-2xl">How to play</h2>
          <ul className="mt-2 list-disc pl-6">
            <li>Jump: Space, Arrow Up or W. On a phone, tap.</li>
            <li>Duck: Arrow Down or S. On a phone, swipe down.</li>
            <li>Cut with your katana: X, J or the sword button (only things marked CUT).</li>
            <li>Pause: P or Esc.</li>
            <li>One hit ends the run, so stay sharp.</li>
          </ul>
        </Card>
      </div>
    </section>
  );
}
