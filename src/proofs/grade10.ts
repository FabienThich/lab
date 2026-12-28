import type { ProofUnit } from './types'

export const MPM2D: ProofUnit[] = [
  {
    unit: 'Analytic geometry',
    proofs: [
      {
        id: 'elimination', name: 'Why elimination works', formula: ['A = B and C = D → A + C = B + D'], where: 'A = B and C = D are the two equations of the system', page: 'linear-systems',
        idea: 'Adding two equations looks strange: why would that be allowed? Because an equation says that its two sides are the same number, so you are only adding equal amounts to both sides.',
        steps: [
          ['Suppose the point (x, y) solves both equations. At that point, the two sides of each equation are equal numbers.', 'A = B', 'C = D'],
          ['Add the number C to both sides of the first equation. This keeps it balanced.', 'A + C = B + C'],
          ['On the right side, C and D are the same number, because of the second equation. So replace C by D.', 'A + C = B + D'],
          ['This is the sum of the two equations. The point (x, y) that solves both of them also solves their sum. Subtracting works for the same reason.'],
          ['Multiplying an equation by a number k also keeps it true, as long as k isn’t 0.', 'A = B → kA = kB'],
          ['So choose multiples that make the numbers in front of one variable opposites, or equal. When you add or subtract, that variable is gone, and an equation with one unknown is left.'],
          ['Nothing false gets in: you can go back from the sum to the original equation by subtracting C = D again. So the new system has exactly the same solution as the old one.'],
        ],
        example: [
          ['Solve 2x + 3y = 13 and 5x − 3y = 1. The y-terms are opposites, so add.', '7x = 14, so x = 2', '2 × 2 + 3y = 13, so y = 3'],
          ['Check in both equations.', '2 × 2 + 3 × 3 = 13', '5 × 2 − 3 × 3 = 1'],
        ],
        note: 'If both variables disappear, look at what is left. A true line such as 0 = 0 means the two equations are the same line. A false one such as 0 = 5 means the lines are parallel.',
      },
      {
        id: 'midpoint', name: 'Midpoint of a line segment', formula: ['M = ⟨{x₁ + x₂|2}, {y₁ + y₂|2}⟩'], pic: 'midpoint', page: 'slope',
        idea: 'Halfway along the segment should also be halfway across and halfway up. Show that this is true, then work out “halfway” for the x-values and for the y-values.',
        steps: [
          ['Let M be the point halfway between A and B. Draw a slope triangle from A to M, and another one from M to B.'],
          ['The two triangles have the same angles: each has a right angle, and their hypotenuses lie on the same line. Their hypotenuses are also equal, because M is halfway. So the two triangles are identical.'],
          ['Identical triangles have equal runs and equal rises. So going from A to M takes you across by half of the total run, and up by half of the total rise.', 'half the run = {x₂ − x₁|2}', 'half the rise = {y₂ − y₁|2}'],
          ['Start at the x-value of A and add half the run.', 'x = x₁ + {x₂ − x₁|2}'],
          ['Write x₁ as 2x₁ over 2, so that the fractions have the same denominator.', 'x = {2x₁|2} + {x₂ − x₁|2} = {2x₁ + x₂ − x₁|2}'],
          ['Combine 2x₁ − x₁.', 'x = {x₁ + x₂|2}'],
          ['The same steps with the heights give the y-value. Each coordinate of the midpoint is an average.', 'y = y₁ + {y₂ − y₁|2} = {y₁ + y₂|2}'],
        ],
        example: [
          ['From A(1, 2) to B(7, 10):', 'x = {1 + 7|2} = 4, y = {2 + 10|2} = 6'],
          ['Check that (4, 6) is the same distance from both ends.', '√((4 − 1)² + (6 − 2)²) = 5', '√((7 − 4)² + (10 − 6)²) = 5'],
        ],
        note: 'Add the coordinates here. Subtracting them gives the run and the rise, which you need for slope and length.',
      },
      {
        id: 'distance', name: 'Length of a line segment', formula: ['d = √((x₂ − x₁)² + (y₂ − y₁)²)'], pic: 'distance', page: 'pythagoras',
        idea: 'A slanted length is hard to read off a grid, but distances straight across and straight up are easy. So turn the segment into the hypotenuse of a right triangle.',
        steps: [
          ['From the first point draw a horizontal line, and from the second point draw a vertical line. They meet at the corner (x₂, y₁). A horizontal and a vertical line meet at 90°, so this is a right triangle, and the segment is its hypotenuse.'],
          ['The horizontal side goes from x₁ to x₂, all at the same height. Its length is the difference between the x-values.', '‹arun = x₂ − x₁›'],
          ['The vertical side goes from height y₁ to height y₂.', '‹brise = y₂ − y₁›'],
          ['Use the Pythagorean theorem: the square of the hypotenuse is the sum of the squares of the other two sides.', '‹cd›² = ‹a(x₂ − x₁)›² + ‹b(y₂ − y₁)›²'],
          ['Undo the square. A length is never negative, so keep only the positive square root.', 'd = √((x₂ − x₁)² + (y₂ − y₁)²)'],
        ],
        example: [
          ['From (1, 2) to (7, 10), the run is 6 and the rise is 8.', 'd = √((7 − 1)² + (10 − 2)²) = √(36 + 64) = √100 = 10'],
        ],
        note: 'It doesn’t matter which point you call the first. Swapping them turns 6 into −6, and both have the same square, 36. If the segment is horizontal or vertical, one of the squares is 0 and the formula still works.',
      },
      {
        id: 'circle-equation', name: 'Equation of a circle', formula: ['x² + y² = r²'], where: 'centre at the origin, radius r', pic: 'circle', page: 'pythagoras',
        idea: 'A circle is all the points at the same distance from the centre. Write that sentence as an equation, using the length of a segment.',
        steps: [
          ['Take any point (x, y) on the circle. Its distance from the centre (0, 0) is the radius.', 'distance = ‹cr›'],
          ['Write the distance with the formula for the length of a segment.', '√((‹ax› − 0)² + (‹by› − 0)²) = ‹cr›'],
          ['Taking away 0 changes nothing.', '√(‹ax›² + ‹by›²) = ‹cr›'],
          ['Square both sides. Both sides are positive, so this is safe: it can be undone.', '‹ax›² + ‹by›² = ‹cr›²'],
          ['It also works the other way. If a point has x² + y² = r², then its distance from the origin is r, so it is on the circle. The equation gives all the points of the circle and no others.'],
          ['You can see it in the drawing too: x, y and r are the sides of a right triangle, for every point of the circle.'],
        ],
        example: [
          ['Is (6, 8) on the circle x² + y² = 100? Is (7, 7)?', '6² + 8² = 100', '7² + 7² = 98'],
          ['(6, 8) is on the circle. (7, 7) gives a bit less than 100, so it is slightly inside.'],
        ],
        note: 'The number on the right is r², not r. For x² + y² = 49, the radius is 7.',
      },
      {
        id: 'right-bisector', name: 'Right bisector', formula: ['PA = PB'], where: 'P is any point on the right bisector of AB', pic: 'bisector', page: 'slope',
        idea: 'The right bisector cuts AB in half at 90°. So P makes two right triangles, one with A and one with B, and we can compare their hypotenuses.',
        steps: [
          ['Let M be the point where the right bisector meets AB. “Bisector” means that M is the midpoint.', 'MA = MB'],
          ['“Right” means that the two lines meet at 90°. So triangles PMA and PMB both have a right angle at M.'],
          ['Use the Pythagorean theorem in each triangle. PA and PB are the hypotenuses.', '‹aPA›² = PM² + MA²', '‹bPB›² = PM² + MB²'],
          ['Compare the right-hand sides. PM is the same segment in both, and MA = MB. So they are equal.', '‹aPA›² = ‹bPB›²'],
          ['Lengths are positive, so if their squares are equal, the lengths are equal.', '‹aPA› = ‹bPB›'],
          ['It works backwards too. If PA = PB, drop a perpendicular from P to AB, meeting it at M. The same two equations now give MA² = MB². So M is the midpoint, and P is on the right bisector.'],
        ],
        example: [
          ['A is (−3, 0), B is (3, 0), and the right bisector is the y-axis. Take P(0, 4).', 'PA = √(3² + 4²) = 5', 'PB = √((−3)² + 4²) = 5'],
        ],
        note: 'This is how you find a place the same distance from two towns. For three towns, find where two right bisectors cross: that point is the centre of the circle through all three.',
      },
      {
        id: 'midsegment', name: 'Joining the midpoints of two sides of a triangle', formula: ['MN is parallel to BC', 'MN = {BC|2}'], where: 'M is the midpoint of AB, N is the midpoint of AC', pic: 'midsegment', page: 'slope',
        idea: 'Put coordinates on the corners. Then “parallel” becomes a question about slopes, and “half as long” becomes a question about run and rise.',
        steps: [
          ['Name the corners A(x₁, y₁), B(x₂, y₂) and C(x₃, y₃). Letters, not numbers, so that the proof covers every triangle.'],
          ['Use the midpoint formula for M on AB and for N on AC.', 'M = ⟨{x₁ + x₂|2}, {y₁ + y₂|2}⟩', 'N = ⟨{x₁ + x₃|2}, {y₁ + y₃|2}⟩'],
          ['Find the run from M to N. The x₁ cancels: corner A plays no part.', 'run = {x₁ + x₃|2} − {x₁ + x₂|2} = {x₃ − x₂|2}'],
          ['The rise works the same way.', 'rise = {y₁ + y₃|2} − {y₁ + y₂|2} = {y₃ − y₂|2}'],
          ['From B to C the run is x₃ − x₂ and the rise is y₃ − y₂. So the run and the rise of MN are exactly half of those of BC.'],
          ['Slope is rise over run. The two halves cancel, so MN and BC have the same slope, and they are parallel.', 'slope of MN = {rise of BC|run of BC} = slope of BC'],
          ['For the length, call the run of BC p and its rise q. Every length is halved, so the hypotenuse is halved too.', 'MN = √(⟨{p|2}⟩² + ⟨{q|2}⟩²) = √{p² + q²|4} = {√(p² + q²)|2} = {BC|2}'],
        ],
        example: [
          ['A(2, 8), B(0, 0), C(6, 0). Then M is (1, 4) and N is (4, 4).'],
          ['MN goes 3 across and 0 up. BC goes 6 across and 0 up. Both are horizontal, and 3 is half of 6.'],
        ],
        note: 'If BC is vertical, its run is 0 and there is no slope. Then the run of MN is 0 as well, so MN is vertical too, and still parallel to BC.',
      },
    ],
  },
  {
    unit: 'Quadratics',
    proofs: [
      {
        id: 'perfect-square', name: 'Perfect square', formula: ['(a + b)² = a² + 2ab + b²', '(a − b)² = a² − 2ab + b²'], pic: 'perfectsquare', page: 'algebra-tiles',
        idea: 'Many people write (a + b)² = a² + b². Draw the square and you can see what they forgot.',
        steps: [
          ['(a + b)² is the area of a square whose side is a + b. Mark the point on each side where a ends and b begins, and draw lines across. The square is cut into four pieces.', 'side = ‹aa› + ‹bb›'],
          ['Two of the pieces are squares: one with side a, and one with side b.', '‹aa²› and ‹bb²›'],
          ['The other two are rectangles, a on one side and b on the other. They are equal.', '‹cab› + ‹cab› = 2ab'],
          ['Add the four pieces. The 2ab is the part that is easy to forget.', '(a + b)² = ‹aa²› + ‹c2ab› + ‹bb²›'],
          ['With algebra: multiply each term of the first bracket by each term of the second.', '(a + b)(a + b) = a² + ab + ba + b² = a² + 2ab + b²'],
          ['For (a − b)², think of it as adding −b. Replace b by −b everywhere.', '(a − b)² = a² + 2a(−b) + (−b)²'],
          ['The middle term becomes negative. The last one stays positive, because a negative times a negative is positive.', '(a − b)² = a² − 2ab + b²'],
        ],
        example: [
          ['Test it with a = 10 and b = 3.', '(10 + 3)² = 169', '10² + 2 × 10 × 3 + 3² = 169', '10² + 3² = 109'],
          ['Without the two rectangles you are 60 short.'],
        ],
      },
      {
        id: 'difference-of-squares', name: 'Difference of squares', formula: ['a² − b² = (a + b)(a − b)'], pic: 'diffsquares', page: 'algebra-tiles',
        idea: 'Draw a² − b² as a big square with a small square cut out of its corner. Then cut and move a piece so that what is left becomes a rectangle.',
        steps: [
          ['Draw a square with side a, and cut a square with side b out of its bottom right corner.', 'area left = ‹aa²› − ‹hb²›'],
          ['Cut straight across, level with the top of the missing corner. This makes two rectangles. The top one is a wide and a − b tall.', '‹atop piece: a by (a − b)›'],
          ['The bottom one is as tall as the missing square, b. Its width is what is left beside the missing square, a − b.', '‹bbottom piece: b by (a − b)›'],
          ['Both pieces have a side of length a − b. Turn the bottom piece and join it to the top piece along that side. Together they make one rectangle.', 'width = ‹aa› + ‹bb›', 'height = a − b'],
          ['Nothing was added or thrown away, so the area is the same as before.', 'a² − b² = (a + b)(a − b)'],
          ['Check with algebra. Multiply each term in the first bracket by each term in the second. The two middle terms are opposites, so they cancel.', '(a + b)(a − b) = a² − ab + ab − b² = a² − b²'],
        ],
        example: [
          ['Use it for mental math.', '52 × 48 = (50 + 2)(50 − 2) = 50² − 2² = 2500 − 4 = 2496'],
        ],
        note: 'The drawing needs a to be bigger than b, but the algebra check works for all numbers. A sum of squares, a² + b², can’t be factored this way.',
      },
      {
        id: 'vertex', name: 'Axis of symmetry and vertex of a parabola', formula: ['x = −{b|2a}', 'k = c − {b²|4a}'], where: 'for y = ax² + bx + c, with a ≠ 0; the vertex is (h, k) with h = −{b|2a}', page: 'completing-square',
        idea: 'Rewrite the equation so that x appears only once, inside a square. A square is smallest when it is 0, and that tells you exactly where the vertex is.',
        steps: [
          ['Start with standard form and factor a out of the two terms that have an x. Leave c alone.', 'y = ax² + bx + c', 'y = a⟨x² + {b|a}x⟩ + c'],
          ['Complete the square inside the bracket. The number in front of x is b over a, and half of it is b over 2a.', 'x² + {b|a}x = ⟨x + {b|2a}⟩² − ⟨{b|2a}⟩² = ⟨x + {b|2a}⟩² − {b²|4a²}'],
          ['Put this back into the equation.', 'y = a⟨⟨x + {b|2a}⟩² − {b²|4a²}⟩ + c'],
          ['Multiply both parts of the bracket by a. In the second part, one a cancels.', 'a × {b²|4a²} = {b²|4a}', 'y = a⟨x + {b|2a}⟩² + c − {b²|4a}'],
          ['Now x appears only inside the square. A square is never negative, and it is 0 for one value of x.', 'x + {b|2a} = 0, so x = −{b|2a}'],
          ['At that x, the height is the part that is left over.', 'k = c − {b²|4a}'],
          ['At every other x the square is positive. If a > 0, something is added to k, so k is the lowest point. If a < 0, something is taken away, so k is the highest point. Either way, this point is the vertex.'],
          ['The vertical line through the vertex is the axis of symmetry. Go a distance s to the right or to the left of it, and the square is s² both times, so the two heights are equal.', 'y = as² + k at x = −{b|2a} + s and at x = −{b|2a} − s'],
        ],
        example: [
          ['For y = 2x² − 12x + 7, use a = 2, b = −12 and c = 7.', 'x = −{−12|2 × 2} = 3', 'k = 7 − {(−12)²|4 × 2} = 7 − 18 = −11'],
          ['Put x = 3 into the equation: it gives the same height.', '2 × 3² − 12 × 3 + 7 = −11'],
        ],
        note: 'You only need to remember the x-value. Once you have it, put it into the equation to find the height.',
      },
      {
        id: 'second-differences', name: 'Second differences', formula: ['second difference = 2a'], where: 'for y = ax² + bx + c, when x goes up by 1', page: 'completing-square',
        idea: 'A table of values hides the rule. To see what the differences must be, make the table with letters instead of numbers.',
        steps: [
          ['Take any row of the table, at x. The next row is at x + 1. The first difference is the next y minus this y.', '[a(x + 1)² + b(x + 1) + c] − [ax² + bx + c]'],
          ['Expand the first bracket. Remember the middle term of the square.', 'a(x + 1)² = ax² + 2ax + a', 'b(x + 1) = bx + b'],
          ['Subtract. The ax², the bx and the c all cancel.', 'first difference = 2ax + a + b'],
          ['This still has an x in it, so the first differences keep changing. That is why a parabola isn’t a line.'],
          ['The next first difference is the same expression, with x + 1 in place of x.', '2a(x + 1) + a + b = 2ax + 2a + a + b'],
          ['The second difference is the change from one first difference to the next.', '(2ax + 2a + a + b) − (2ax + a + b) = 2a'],
          ['There is no x left. So the second difference is the same everywhere in the table, and it is twice the leading coefficient.'],
        ],
        example: [
          ['y = 3x² + x gives 0, 4, 14, 30 for x = 0, 1, 2, 3.', '4 − 0 = 4, 14 − 4 = 10, 30 − 14 = 16', '10 − 4 = 6, 16 − 10 = 6'],
          ['The second difference is 6, which is 2 × 3.'],
        ],
        note: 'If x goes up by some other step w, the second difference is 2aw². So always check the x column first.',
      },
    ],
  },
  {
    unit: 'Trigonometry',
    proofs: [
      {
        id: 'trig-ratios', name: 'Sine, cosine and tangent', formula: ['sin θ = {opposite|hypotenuse}', 'cos θ = {adjacent|hypotenuse}', 'tan θ = {opposite|adjacent}'], where: 'θ is a sharp angle in a right triangle', pic: 'similar', page: 'trig-ratios',
        idea: 'Your calculator gives one answer for sin 30°, and never asks how big the triangle is. Why doesn’t the size matter?',
        steps: [
          ['Draw two right triangles of different sizes that both have the angle θ.'],
          ['Each has a right angle and an angle θ. The third angle is what is left of 180°, so it is the same in both.', 'third angle = 180° − 90° − θ = 90° − θ'],
          ['Triangles with the same three angles are similar. So the large one is a scale copy of the small one, and every side is multiplied by the same number k.'],
          ['Compare opposite over hypotenuse in the two triangles. The k cancels.', '{k × ‹bopposite›|k × ‹chypotenuse›} = {‹bopposite›|‹chypotenuse›}'],
          ['So this ratio depends only on the angle. The same is true for the other two ratios.', '{k × ‹aadjacent›|k × ‹chypotenuse›} = {‹aadjacent›|‹chypotenuse›}', '{k × ‹bopposite›|k × ‹aadjacent›} = {‹bopposite›|‹aadjacent›}'],
          ['Each angle has one value for each ratio, so it makes sense to give the ratios names: sin θ, cos θ and tan θ. The names are definitions. What needed a proof is that there is only one value for each angle.'],
        ],
        example: [
          ['A 3, 4, 5 triangle and a 6, 8, 10 triangle have the same angles.', '{3|5} = 0.6, {6|10} = 0.6'],
          ['The sine of the angle across from the shortest side is 0.6 in both.'],
        ],
        note: 'Opposite and adjacent depend on which angle you stand at. The hypotenuse never changes: it is always across from the right angle.',
      },
    ],
  },
]
