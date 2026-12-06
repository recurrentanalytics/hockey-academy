/** The argument in words: similar triangles, angle play, the price of depth, and what the model leaves out. */
import { EvidenceChip } from '../../../ui/index.tsx';

function Triangles() {
  // schematic top view, not to scale: puck P, block of width w at distance D − g, shadow s on the goal plane at distance D
  const P = { x: 26, y: 92 }, xb = 214, xg = 330, w = 26;
  const s = (w * (xg - P.x)) / (xb - P.x);
  return (
    <svg className="gk-diagram" viewBox="0 0 400 190" role="img"
      aria-label="Similar triangles seen from above: rays from the puck P past the two ends of a block of width w, standing at distance D minus g from the puck, reach the goal plane at distance D and mark a shadow of width s. The two triangles share the angle at P.">
      <polygon className="tri" points={`${P.x},${P.y} ${xg},${P.y - s} ${xg},${P.y + s}`} />
      <line className="ray" x1={P.x} y1={P.y} x2={xg} y2={P.y - s} />
      <line className="ray" x1={P.x} y1={P.y} x2={xg} y2={P.y + s} />
      <line className="pln" x1={xg} y1={18} x2={xg} y2={166} />
      <line className="shd" x1={xg} y1={P.y - s} x2={xg} y2={P.y + s} />
      <line className="blk" x1={xb} y1={P.y - w} x2={xb} y2={P.y + w} />
      <circle className="pk" cx={P.x} cy={P.y} r={4.5} />
      <text x={P.x - 4} y={P.y - 12} textAnchor="middle">P</text>
      <text x={xb - 9} y={P.y + 4} textAnchor="end">w</text>
      <text x={xg + 9} y={P.y + 4}>s</text>
      <text x={xg} y={12} textAnchor="middle">goal plane</text>
      {/* distances */}
      <path className="dim" d={`M${P.x},150 V160 M${xb},150 V160 M${P.x},155 H${xb}`} />
      <text x={(P.x + xb) / 2} y={148} textAnchor="middle">D − g</text>
      <path className="dim" d={`M${xb},155 H${xg} M${xg},150 V160`} />
      <text x={(xb + xg) / 2} y={148} textAnchor="middle">g</text>
      <path className="dim" d={`M${P.x},174 V184 M${xg},174 V184 M${P.x},179 H${xg}`} />
      <text x={(P.x + xg) / 2} y={172} textAnchor="middle">D</text>
    </svg>
  );
}

export function Theory() {
  return (
    <section className="gk-theory rule-top">
      <h2>The argument</h2>
      <div className="cols">
        <div>
          <h3>1 · The shadow, by similar triangles</h3>
          <p className="small" style={{ marginTop: 8 }}><EvidenceChip cls="K" detail="geometry" /></p>
          <p>
            Let the puck leave a point <i>P</i> at perpendicular distance <i>D</i> from the goal plane, and let a block of width <i>w</i> stand
            parallel to the goal line at depth <i>g</i> in front of that plane. The two rays from <i>P</i> past the ends of the block and the
            block itself form a triangle; the same two rays and the goal plane form a larger one. They share the angle at <i>P</i> and their
            far sides are parallel, so they are similar, and their sizes are in the ratio of their distances from <i>P</i>:
          </p>
          <Triangles />
          <p className="gk-eq"><i>s</i> / <i>w</i> = <i>D</i> / (<i>D</i> − <i>g</i>) &nbsp;⇒&nbsp; <i>s</i> = <i>w</i> · <i>D</i> / (<i>D</i> − <i>g</i>)</p>
          <p>
            The same triangle stood on its side gives the height. Measured from the release height <i>h</i>, a point of the block at height <i>z</i>
            lands at <i>z′</i> with
          </p>
          <p className="gk-eq"><i>z′</i> − <i>h</i> = (<i>z</i> − <i>h</i>) · <i>D</i> / (<i>D</i> − <i>g</i>)</p>
          <p>
            so the shadow is the silhouette enlarged by <i>D</i>/(<i>D</i> − <i>g</i>) in both directions about the point of the goal plane straight
            in front of the puck, and its area grows by the square of that factor. On the goal line (<i>g</i> = 0) the factor is 1: the shadow is
            the silhouette itself. To hide a mouth of width <i>W</i> from a puck in front of the middle, a block of width <i>w</i> must stand at
          </p>
          <p className="gk-eq"><i>g</i> ≥ <i>D</i> · (1 − <i>w</i> / <i>W</i>)</p>
          <p className="muted small">
            A block that is square to a puck off the centre of the ice is not parallel to the goal line; each of its points then has its own
            depth and its own factor. The laboratory projects every corner separately, so its figures are exact in that case too.
          </p>
        </div>

        <div>
          <h3>2 · Angle play</h3>
          <p className="small" style={{ marginTop: 8 }}><EvidenceChip cls="K" detail="geometry" /> <EvidenceChip cls="C" detail="vocabulary" /></p>
          <p>
            The <b>centre line</b> runs from the puck to the middle of the goal line. A goalkeeper is <b>on angle</b> when the middle of the block
            lies on it, and <b>square</b> when the block is perpendicular to it. On angle, the middle of the block hides the middle of the goal
            line and the shadow straddles it; square, the block offers the shooter its full width.
          </p>
          <p>
            The wedge itself is the angle the mouth subtends at the puck. With the puck at lateral position <i>u</i> and distance <i>D</i> from the
            goal plane,
          </p>
          <p className="gk-eq"><i>θ</i> = atan((<i>W</i>/2 − <i>u</i>) / <i>D</i>) + atan((<i>W</i>/2 + <i>u</i>) / <i>D</i>)</p>
          <p>
            and far from the goal, at distance <i>r</i> and angle <i>α</i> off the centre of the ice, <i>θ</i> ≈ <i>W</i> · cos <i>α</i> / <i>r</i>:
            the mouth narrows with the cosine of the angle and vanishes on the goal line extended. That is the whole reason a sharp-angle shot
            sees so little net.
          </p>
          <p>
            Off the centre of the ice the post nearer the puck is the <b>short side</b>, the other the <b>far side</b>. Move the block a distance
            <i> e</i> along the goal line towards the far side and its shadow moves <i>e</i> · <i>D</i>/(<i>D</i> − <i>g</i>) with it: the short side
            opens by more than the step that caused it, because the error is magnified exactly as the block is.
          </p>

          <h3 style={{ marginTop: 'var(--s-5)' }}>3 · The price of depth</h3>
          <p className="small" style={{ marginTop: 8 }}><EvidenceChip cls="K" detail="path length" /> <EvidenceChip cls="M" detail="movement, assumed" /></p>
          <p>
            For a puck at (<i>u</i>, <i>D</i>) the on-angle point at depth <i>g</i> lies at <i>u</i> · <i>g</i> / <i>D</i> along the goal line. After a
            pass from <i>P</i><sub>1</sub> to <i>P</i><sub>2</sub> the goalkeeper who keeps the same depth must therefore travel
          </p>
          <p className="gk-eq"><i>L</i> = <i>g</i> · | <i>u</i><sub>2</sub>/<i>D</i><sub>2</sub> − <i>u</i><sub>1</sub>/<i>D</i><sub>1</sub> |</p>
          <p>
            — a distance proportional to the depth. On the goal line there is nothing to recover; a metre out, the same pass asks for a real
            push. The time allowed is the pass length divided by the pass speed. The time needed comes from an assumed movement model: a
            reaction time <i>t</i><sub>r</sub>, then constant acceleration <i>a</i> up to a top speed <i>v</i>:
          </p>
          <p className="gk-eq"><i>t</i> = <i>t</i><sub>r</sub> + √(2<i>L</i>/<i>a</i>) &nbsp;if <i>L</i> ≤ <i>v</i>²/2<i>a</i>, &nbsp;else&nbsp; <i>t</i><sub>r</sub> + <i>L</i>/<i>v</i> + <i>v</i>/2<i>a</i></p>
          <p>
            A goalkeeper who is late is caught part-way, off the new angle, and the shadow slides off the mouth. Depth therefore buys coverage
            against the shot in front of you and sells it against the pass. Where the best compromise lies is not a fact about goaltending:
            it follows from the numbers you assume, and it moves when you change them.
          </p>
        </div>

        <div>
          <h3>Assumptions</h3>
          <ul className="gk-list small" style={{ marginTop: 10 }}>
            <li><b>Straight-line shots.</b> The puck is a point that travels in a straight line from the release point; no curve, no drop, no size.</li>
            <li><b>A rigid silhouette.</b> The goalkeeper is one upright rectangle (optionally with two rectangular hands) of the size you set. It does not react to the shot, reach, drop or close its gaps.</li>
            <li><b>No screens, deflections or rebounds.</b> Only the direct shot from the marked point exists.</li>
            <li><b>No reading of the shooter.</b> The block is placed by a rule of position, not by anticipation; the shooter does not aim, deke or hold.</li>
            <li><b>Goal and crease as the rulebook draws them.</b> Width, height and crease come from the rink engine for the chosen code; a goal counts when the line crosses the goal plane inside the mouth.</li>
            <li><b>Movement by assumption.</b> Pass speed, reaction time, acceleration and top speed are your inputs with neutral defaults; none is a measurement.</li>
          </ul>

          <h3 style={{ marginTop: 'var(--s-5)' }}>What this omits</h3>
          <ul className="gk-list small" style={{ marginTop: 10 }}>
            <li>The percentages are shares of the <i>area</i> of the mouth on the goal plane. They are not probabilities of a save or of a goal: shooters do not aim uniformly and goalkeepers move.</li>
            <li>The time of flight of the shot, during which a real goalkeeper is still moving, and any braking at the end of a push.</li>
            <li>Rotation: the late goalkeeper is taken to be square to the new puck wherever they are caught.</li>
            <li>The thickness of the body and equipment, the stick, the five-hole and every other gap inside the outline.</li>
            <li>The size of the puck and of the posts; shots that go in off the iron.</li>
            <li>Everything tactical: defenders in the lane, the threat of a second pass, the handedness of the shooter, the risk of leaving the crease.</li>
            <li>Whether maximum covered area is the right aim at all. On a slanted block the largest shadow is not always found exactly on the centre line — the model reports the area, and leaves the judgement to you.</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
