import { Extras } from "./Extras";
import { Simulator } from "./Simulator";
import { Arcade } from "./Arcade";
import { Heading } from "./motion";
import { profile } from "./profile";
export function Lab() {
  return (
    <section className="dark lab" id="lab">
      <Heading label="06 | Creative lab" title="Try something new." />
      <Extras />
      <h3>Build a smart device.</h3>
      <p>
        Choose a starter circuit, drag the parts into place and adjust the
        threshold. Watch the output change as the sensor reading crosses the
        dotted line.
      </p>
      <Simulator />
      <Arcade />
      <h3 className="mt-20">Currently exploring</h3>
      <div className="topics">
        {profile.topics.map((t, i) => (
          <div key={t} className="reveal">
            <small>0{i + 1}</small> {t}
          </div>
        ))}
      </div>
    </section>
  );
}
