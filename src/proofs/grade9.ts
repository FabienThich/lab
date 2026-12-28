import type { ProofUnit } from './types'

export const MTH1W: ProofUnit[] = [
  {
    unit: 'Lines',
    proofs: [
      {
        id: 'slope', name: 'Slope is the same everywhere on a line', formula: ['m = {rise|run} = {y₂ − y₁|x₂ − x₁}'], where: '(x₁, y₁) and (x₂, y₂) are any two points on a line that isn’t vertical', pic: 'slope', page: 'slope',
        idea: 'You and a friend pick different points on the same line. Why do you always get the same slope? Because your two slope triangles are scale copies of each other.',
        steps: [
          ['Pick any two points on the line and draw a slope triangle: go straight across, then straight up. Do it again with two other points, farther apart.'],
          ['Compare the angles of the two triangles. Each has a right angle, because across and up meet at 90°.'],
          ['Both runs are horizontal, so they are parallel, and the slanted line crosses both of them. It makes the same angle with each one (the F pattern).'],
          ['Two angles match, so the third ones match too, because the angles in every triangle add to 180°. Triangles with the same angles are similar: one is an enlargement of the other.'],
          ['Say the large triangle is k times the size of the small one. Then its rise and its run are both k times as long.', 'large rise = k × ‹bsmall rise›', 'large run = k × ‹asmall run›'],
          ['Divide. The k is on the top and on the bottom, so it cancels.', '{large rise|large run} = {k × ‹bsmall rise›|k × ‹asmall run›} = {‹bsmall rise›|‹asmall run›}'],
          ['So every slope triangle on the line gives the same number, and we can call it the slope of the line. The rise is the difference of the y-values, and the run is the difference of the x-values.', 'm = {y₂ − y₁|x₂ − x₁}'],
        ],
        example: [
          ['The points (0, 1), (2, 4) and (6, 10) are on one line. Use two different pairs.', 'm = {4 − 1|2 − 0} = {3|2}', 'm = {10 − 4|6 − 2} = {6|4} = {3|2}'],
        ],
        note: 'Subtract in the same order on the top and the bottom. If the line goes down as you move right, the rise is negative and so is the slope.',
      },
      {
        id: 'line-equation', name: 'Equation of a line', formula: ['y = mx + b', 'y − y₁ = m(x − x₁)'], where: 'm is the slope, b is the y-intercept, (x₁, y₁) is any point on the line', page: 'slope',
        idea: 'An equation of a line is a test that every point on the line passes. The test is: “is the slope from a known point to me equal to m?”',
        steps: [
          ['The line crosses the y-axis at height b. On the y-axis x is 0, so this gives us one point of the line.', 'known point: (0, b)'],
          ['Let (x, y) be any other point on the line. The slope between any two points of a line is always m.', 'm = {y − b|x − 0} = {y − b|x}'],
          ['Multiply both sides by x to clear the fraction.', 'mx = y − b'],
          ['Add b to both sides.', 'y = mx + b'],
          ['The point (0, b) passes the test too, so the equation covers the whole line.', 'x = 0: y = m × 0 + b = b'],
          ['What if you know some other point (x₁, y₁), and not the y-intercept? Start from that point instead.', 'm = {y − y₁|x − x₁}'],
          ['Multiply both sides by x − x₁.', 'y − y₁ = m(x − x₁)'],
        ],
        example: [
          ['A line has slope 3 and passes through (2, 5).', 'y − 5 = 3(x − 2)', 'y = 3x − 6 + 5 = 3x − 1'],
          ['Check the point: x = 2 should give 5.', '3 × 2 − 1 = 5'],
        ],
        note: 'Points that aren’t on the line fail the test, because the slope to them from the known point isn’t m. A vertical line has no slope, so it needs its own equation, x = a number.',
      },
      {
        id: 'perpendicular-slopes', name: 'Perpendicular lines', formula: ['m₁ × m₂ = −1'], where: 'neither line is vertical', pic: 'perpendicular', page: 'slope',
        idea: 'Perpendicular means turned by 90°. So draw a slope triangle on one line, turn the whole picture by 90°, and see what happens to the run and the rise.',
        steps: [
          ['Start at the point where the lines cross. On the first line, go across by p and up by q to reach another point of the line.', 'm₁ = {rise|run} = {‹bq›|‹ap›}'],
          ['Now turn this triangle by 90° counterclockwise around the crossing point. The first line lands on the second line, because the lines are perpendicular. The triangle keeps its size, so its sides are still p and q.'],
          ['Look at where the sides went. The side p used to point right, and now it points up. The side q used to point up, and now it points left. Left is a negative run.', 'new rise = ‹ap›', 'new run = −‹bq›'],
          ['Write the slope of the second line with its own rise and run. It is the first slope flipped over, with the opposite sign.', 'm₂ = {‹ap›|−‹bq›} = −{‹ap›|‹bq›}'],
          ['Multiply the two slopes. The p’s cancel, the q’s cancel, and only the minus sign is left.', 'm₁ × m₂ = {q|p} × ⟨−{p|q}⟩ = −{pq|pq} = −1'],
          ['It works backwards too. If m₁ × m₂ = −1, then m₂ is exactly the slope of the turned line, so the second line is the first one turned by 90°. That is why you can use the product to test for a right angle.'],
        ],
        example: [
          ['A line with slope 2 over 3 goes 3 right and 2 up. Turned by 90°, it goes 3 up and 2 left.', 'm₂ = {3|−2} = −{3|2}', '{2|3} × ⟨−{3|2}⟩ = −1'],
        ],
        note: 'A horizontal line and a vertical line are also perpendicular, but the vertical one has no slope (its run is 0), so the rule can’t be used for that pair.',
      },
    ],
  },
  {
    unit: 'Angles',
    proofs: [
      {
        id: 'parallel-angles', name: 'Angles between parallel lines', formula: ['F pattern: equal', 'Z pattern: equal', 'C pattern: add to 180°'], where: 'a third line crosses two parallel lines', pic: 'zangles', page: 'angle-sum',
        idea: 'Prove the F pattern by sliding one line onto the other. The other two patterns then follow from angles you already know.',
        steps: [
          ['F pattern. Slide the top line down along the crossing line until it reaches the bottom one. Sliding doesn’t turn it. The two lines point in the same direction, because they are parallel, so the top line lands exactly on the bottom line.'],
          ['The crossing line didn’t move, so the angle between the lines stays the same during the slide. Angle a lands on angle a′.', '‹aa› = ‹aa′›'],
          ['Z pattern. Angle z is across from a where the lines cross, and opposite angles are equal.', '‹az› = ‹aa›'],
          ['Both z and a′ are equal to a, so they are equal to each other.', '‹az› = ‹aa′›'],
          ['C pattern. Angle k is beside a, and together they fill a straight line.', '‹bk› + ‹aa› = 180°'],
          ['Replace a by a′, since they are equal. Now both angles are between the parallel lines, on the same side.', '‹bk› + ‹aa′› = 180°'],
        ],
        example: [
          ['If a = 53°, then a′ = 53°, z = 53°, and k = 180° − 53° = 127°.'],
          ['Check the C pattern: 127° + 53° = 180°.'],
        ],
        note: 'All of this depends on the lines being parallel. If they aren’t, the top line lands at a tilt after the slide, and the angles don’t match. So equal F or Z angles are also a test: they tell you that two lines are parallel.',
      },
      {
        id: 'exterior-angle', name: 'Exterior angle of a triangle', formula: ['exterior angle = A + B'], where: 'A and B are the two interior angles that are not beside it', pic: 'exterior', page: 'angle-sum',
        idea: 'Angle C has two partners that both bring it up to 180°: the exterior angle beside it, and the other two angles of the triangle. So those partners are equal.',
        steps: [
          ['Make one side of the triangle longer, past corner C. The angle between that longer side and the triangle is the exterior angle. Call it e.'],
          ['Angles C and e are side by side on a straight line.', '‹cC› + ‹he› = 180°'],
          ['The three angles of the triangle also add to 180°.', '‹cC› + ‹aA› + ‹bB› = 180°'],
          ['Both left-hand sides are 180°, so they are equal to each other.', '‹cC› + ‹he› = ‹cC› + ‹aA› + ‹bB›'],
          ['Subtract C from both sides.', '‹he› = ‹aA› + ‹bB›'],
        ],
        example: [
          ['If A = 70° and B = 45°, then C = 180° − 115° = 65°.'],
          ['The exterior angle is 180° − 65° = 115°, which is 70° + 45°.'],
        ],
      },
      {
        id: 'polygon-angles', name: 'Angles in a polygon', formula: ['interior angles: 180°(n − 2)', 'exterior angles: 360°'], where: 'n is the number of sides; no corner points inward', pic: 'polygon', page: 'angle-sum',
        idea: 'You already know that a triangle has 180°. So cut the polygon into triangles and count them.',
        steps: [
          ['Pick one corner and draw a straight line from it to every other corner you can. You can’t draw to the corner itself, and the two corners beside it are already joined to it by sides. That leaves n − 3 lines.', 'number of cuts = n − 3'],
          ['The first cut makes two pieces, and each new cut makes one more piece. So there is always one more triangle than there are cuts.', 'number of triangles = (n − 3) + 1 = n − 2'],
          ['The angles of all the triangles together fill the corners of the polygon exactly, with nothing left over. Each triangle has 180°.', 'interior sum = 180°(n − 2)'],
          ['Now the exterior angles. Make each side longer at one end. At every corner the interior angle and the exterior angle fill a straight line.', 'interior + exterior = 180° at each corner'],
          ['There are n corners, so add this up n times.', 'interior sum + exterior sum = 180°n'],
          ['Subtract the interior sum.', 'exterior sum = 180°n − 180°(n − 2)', '= 180°n − 180°n + 360° = 360°'],
          ['The n is gone, so the answer is the same for every polygon. Imagine walking around the outside: the exterior angles are how much you turn at each corner, and once around is a full turn.'],
        ],
        example: [
          ['A hexagon has 6 sides, so 4 triangles.', '180 × (6 − 2) = 720'],
          ['If it is regular, share this equally among 6 corners. The exterior angle is what is left of 180°.', '{720|6} = 120', '180 − 120 = 60 = {360|6}'],
        ],
      },
    ],
  },
  {
    unit: 'Length and area',
    proofs: [
      {
        id: 'triangle-area', name: 'Area of a parallelogram and a triangle', formula: ['parallelogram: A = bh', 'triangle: A = {bh|2}'], where: 'h is the height at right angles to the base b', pic: 'parallelogram', page: 'area-volume',
        idea: 'We know the area of a rectangle. Turn the parallelogram into a rectangle, then see that a triangle is half of a parallelogram.',
        steps: [
          ['Take a parallelogram. From the top left corner, cut straight down to the base. The cut is the height h, and it slices off a right triangle.'],
          ['Slide this triangle to the other end. It fits exactly, because the two slanted sides of a parallelogram are parallel and have the same length.'],
          ['The new shape is a rectangle. The base lost a piece on the left and gained the same piece on the right, so it is still b. The height is still h, and no area was lost.', 'parallelogram: A = ‹ab› × ‹bh›'],
          ['Now take any triangle, and make an exact copy of it. Turn the copy upside down and join it to the first one along a slanted side.'],
          ['In the new shape, opposite sides are equal, because each pair is the same side of the triangle and its copy. So it is a parallelogram, with the same base and the same height as the triangle.', 'two triangles = ‹ab› × ‹bh›'],
          ['One triangle is half of that.', 'triangle: A = {‹ab› × ‹bh›|2}'],
        ],
        example: [
          ['A triangle with base 8 cm and height 5 cm is half of an 8 by 5 rectangle.', 'A = {8 × 5|2} = 20'],
          ['The area is 20 cm².'],
        ],
        note: 'The height is never the slanted side. If a parallelogram leans so far that the cut misses the base, turn it and use its longer side as the base: then the cut fits.',
      },
      {
        id: 'trapezoid-area', name: 'Area of a trapezoid', formula: ['A = {(a + b)h|2}'], where: 'a and b are the parallel sides', pic: 'trapezoid', page: 'area-volume',
        idea: 'Use the same trick as for the triangle: two copies fit together to make a parallelogram.',
        steps: [
          ['Take a trapezoid with a on top and b on the bottom. Make a copy and turn it upside down, so its b is on top and its a is on the bottom.'],
          ['Push the two together so the slanted sides touch. They have the same length and the same tilt, so they fit.'],
          ['Along the top there is now an a followed by a b. Along the bottom there is a b followed by an a. The top and the bottom have the same length, and they are parallel, so the new shape is a parallelogram.', 'base = ‹aa› + ‹bb›'],
          ['Its height is the height of the trapezoid. Use the area of a parallelogram.', 'two trapezoids = (‹aa› + ‹bb›)h'],
          ['One trapezoid is half.', 'A = {(‹aa› + ‹bb›)h|2}'],
        ],
        example: [
          ['With parallel sides 4 and 10 and height 6:', 'A = {(4 + 10) × 6|2} = 42'],
          ['Another way to see it: the average width is 7, and 7 × 6 = 42.'],
        ],
        note: 'Two shapes you know are special cases. If a = b you get the parallelogram, bh. If a shrinks to 0 you get the triangle, bh over 2.',
      },
      {
        id: 'best-rectangle', name: 'The best rectangle for a fixed perimeter', formula: ['a square: side = {P|4}'], where: 'P is the perimeter, and the goal is the largest area', pic: 'bestrect', page: 'area-volume',
        idea: 'Start from the square, and measure how much area you lose by making one side longer and the other side shorter.',
        steps: [
          ['The four sides of a square are equal, so with perimeter P each side is P over 4. Call it s.', 's = {P|4}'],
          ['Any other rectangle with the same perimeter also has length + width = 2s. So if the length is d more than s, the width has to be d less than s.', 'length = s + d', 'width = s − d'],
          ['Multiply to get the area. This is a difference of squares, so the middle terms cancel.', 'A = (s + d)(s − d) = s² − sd + sd − d² = s² − d²'],
          ['The first part, s², is the area of the square. The second part, d², is what you lose. A square number is never negative, so you can’t gain anything by moving away from the square.', 'A = ‹cs²› − ‹hd²›'],
          ['The loss is 0 only when d = 0, and then both sides are s. The square is the best rectangle.'],
        ],
        example: [
          ['With 40 m of fence, the square has side 10 m. Compare it with two other rectangles.', '10 × 10 = 100', '12 × 8 = 96 = 100 − 2²', '15 × 5 = 75 = 100 − 5²'],
        ],
        note: 'It also works the other way: for a fixed area, the square needs the smallest perimeter. If one side is a wall and only three sides need fence, the answer changes: the best shape is twice as long as it is wide.',
      },
    ],
  },
  {
    unit: 'Volume and surface area',
    proofs: [
      {
        id: 'pyramid-volume', name: 'Volume of a pyramid and a cone', formula: ['V = {(area of the base) × h|3}', 'cone: V = {πr²h|3}'], pic: 'cubepyramid', page: 'area-volume',
        idea: 'Where does the 3 come from? From a cube that splits into three identical pyramids. Then we show that the shape of the base doesn’t matter.',
        steps: [
          ['Take a cube with side s, and pick one corner. Three faces of the cube don’t touch that corner. Join the corner to all the points of each of those faces. This makes three pyramids, and together they fill the cube.'],
          ['Each pyramid has a square base with area s² and height s. The three are identical: turn the cube around the chosen corner, and each one lands on the next. So each one has a third of the volume of the cube.', 'V = {s³|3} = {s² × s|3} = {(area of the base) × h|3}'],
          ['That is one special pyramid. To compare it with other pyramids and cones, slice them parallel to the base. At a distance t from the point, the slice is the base shrunk by the factor t over h, by similar triangles.', 'scale factor = {t|h}'],
          ['When lengths shrink by a factor, areas shrink by the square of that factor.', 'area of the slice = (area of the base) × ⟨{t|h}⟩²'],
          ['Look at what isn’t in this rule: the shape of the base, and whether the point is over the middle or off to one side. So two of these solids with the same base area and the same height have equal slices at every level. Stacks of equal slices hold the same volume (this is Cavalieri’s principle).'],
          ['So every pyramid or cone whose base area is s² and whose height is s has a volume of one third of s² × s, the same as in the cube.'],
          ['Now change the height. Stretching a solid to k times its height makes every thin slice k times as thick, so the volume is multiplied by k. The formula is multiplied by k too, so it is still true, and every height is covered.', 'V = {(area of the base) × h|3}'],
          ['For a cone the base is a circle.', 'V = {πr²h|3}'],
        ],
        example: [
          ['A cone has radius 3 cm and height 10 cm. The can with the same radius and height holds 90π cm³.', 'V = {π × 3² × 10|3} = 30π ≈ 94.2'],
          ['It takes three full cones to fill the can.'],
        ],
        note: 'The height is measured straight down from the point to the base, not along the slanted side.',
      },
      {
        id: 'cone-surface', name: 'Surface area of a cone', formula: ['SA = πr² + πrs', 's² = r² + h²'], where: 's is the slant height, measured along the side from the point to the edge', pic: 'sector', page: 'area-volume',
        idea: 'Cut the side of the cone along a straight line and flatten it. It becomes a slice of a bigger circle, and we can work out what fraction of that circle it is.',
        steps: [
          ['Every point on the edge of the cone is the same distance s from the tip. So when the side is flattened, those points lie on a circle of radius s. The flat shape is a slice of that big circle.'],
          ['The curved edge of the slice used to go around the base of the cone, so its length is the circumference of the base.', 'curved edge = ‹a2πr›'],
          ['The full big circle has a circumference of 2πs. Compare the two to see what fraction of the big circle we have.', 'fraction = {‹a2πr›|2π‹bs›} = {‹ar›|‹bs›}'],
          ['The slice has the same fraction of the area.', 'curved area = {r|s} × πs²'],
          ['One s cancels.', 'curved area = πrs'],
          ['Add the circle at the bottom.', 'SA = πr² + πrs'],
          ['If you know h instead of s, look inside the cone. The height, the radius and the slant make a right triangle, with s as the hypotenuse.', 's² = r² + h²'],
        ],
        example: [
          ['A cone has radius 3 cm and height 4 cm.', 's = √(3² + 4²) = 5', 'SA = π × 3² + π × 3 × 5 = 24π ≈ 75.4'],
        ],
        note: 'A paper cone with no bottom needs only πrs.',
      },
      {
        id: 'sphere-volume', name: 'Volume of a sphere', formula: ['V = {4πr³|3}'], pic: 'sphere', page: 'area-volume',
        idea: 'Compare half of a sphere with a solid you already know: a cylinder with a cone taken out of it. They look different, but at every height their slices have the same area.',
        steps: [
          ['Put a half sphere of radius r flat side down. Beside it, put a cylinder with radius r and height r. From the cylinder, remove a cone that stands on its point, with its wide end at the top. The cone also has radius r and height r.'],
          ['Slice the half sphere at height h. The slice is a circle. Its radius, the height h and the radius r of the sphere make a right triangle, and r is the hypotenuse.', '(radius of slice)² = r² − h²'],
          ['So the area of the slice is:', '‹aπ(r² − h²) = πr² − πh²›'],
          ['Slice the other solid at the same height. The cylinder gives a circle of radius r. The cone leaves a round hole. This cone is as wide as it is tall, so at height h the hole has radius h.', '‹bπr² − πh²›'],
          ['The two areas are the same, and this is true for every h. So the two solids are stacks of equal slices, and they have the same volume (Cavalieri’s principle).'],
          ['Find the volume of the second solid: cylinder minus cone, both with height r.', 'half sphere = πr² × r − {πr² × r|3} = πr³ − {πr³|3} = {2πr³|3}'],
          ['Double it to get the whole sphere.', 'V = 2 × {2πr³|3} = {4πr³|3}'],
        ],
        example: [
          ['A ball has radius 3 cm.', 'V = {4π × 3³|3} = 36π ≈ 113.1'],
          ['The can that fits tightly around it has radius 3 and height 6, and holds 54π cm³. The ball fills two thirds of the can.', '{36π|54π} = {2|3}'],
        ],
        note: 'Archimedes found the two thirds more than 2000 years ago. He was so proud of it that he wanted a sphere in a cylinder carved on his tomb.',
      },
      {
        id: 'sphere-surface', name: 'Surface area of a sphere', formula: ['SA = 4πr²'], page: 'area-volume',
        idea: 'A sphere can’t be flattened without tearing it. So go through its volume: fill it with thin pyramids whose points meet at the centre.',
        steps: [
          ['Divide the surface into many tiny patches. Join the edge of each patch to the centre of the sphere. The sphere is now filled with thin pointed solids, like the seeds of a dandelion.'],
          ['If the patches are tiny, they are almost flat, so each solid is almost a pyramid. Its base is the patch, and its height is r.', 'one pyramid = {(patch) × r|3}'],
          ['Add them all. Every pyramid has the same r over 3, so factor it out.', 'V = {(patch₁ + patch₂ + patch₃ + …) × r|3}'],
          ['All the patches together are the whole surface. As the patches get smaller, “almost” becomes exact.', 'V = {SA × r|3}'],
          ['We already know the volume of a sphere, so put it in.', '{4πr³|3} = {SA × r|3}'],
          ['Multiply both sides by 3, then divide both sides by r.', '4πr³ = SA × r', 'SA = 4πr²'],
        ],
        example: [
          ['A ball has radius 3 cm.', 'SA = 4π × 3² = 36π ≈ 113.1'],
          ['It is the area of exactly four circles with the same radius, 4 × 9π. You can test it: the peel of an orange fills four circles traced around the orange.'],
        ],
      },
    ],
  },
]
