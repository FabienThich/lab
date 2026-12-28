import { lazy, Suspense, type ReactNode } from 'react'
import { HashRouter, Route, Routes } from 'react-router'
import { Layout } from './components/Layout'
import { Home } from './pages/Home'
const PracticeHub = lazy(() => import('./pages/PracticeHub').then((m) => ({ default: m.PracticeHub })))
const MistakesPage = lazy(() => import('./pages/MistakesPage').then((m) => ({ default: m.MistakesPage })))
const TestPlanPage = lazy(() => import('./pages/TestPlanPage').then((m) => ({ default: m.TestPlanPage })))
const PracticePage = lazy(() => import('./pages/PracticePage').then((m) => ({ default: m.PracticePage })))
const WorksheetPage = lazy(() => import('./pages/WorksheetPage').then((m) => ({ default: m.WorksheetPage })))
const OldProof = lazy(() => import('./pages/OldProof'))
// Grade 9
const AngleSum = lazy(() => import('./topics/AngleSum').then((m) => ({ default: m.AngleSum })))
const AreaVolume = lazy(() => import('./topics/AreaVolume').then((m) => ({ default: m.AreaVolume })))
const CircleArea = lazy(() => import('./topics/CircleArea').then((m) => ({ default: m.CircleArea })))
const Pythagoras = lazy(() => import('./topics/Pythagoras').then((m) => ({ default: m.Pythagoras })))
const Slope = lazy(() => import('./topics/Slope').then((m) => ({ default: m.Slope })))
// Grade 10
const AlgebraTiles = lazy(() => import('./topics/AlgebraTiles').then((m) => ({ default: m.AlgebraTiles })))
const CompletingSquare = lazy(() => import('./topics/CompletingSquare').then((m) => ({ default: m.CompletingSquare })))
const LinearSystems = lazy(() => import('./topics/LinearSystems').then((m) => ({ default: m.LinearSystems })))
const QuadraticFormula = lazy(() => import('./topics/QuadraticFormula').then((m) => ({ default: m.QuadraticFormula })))
const TrigRatios = lazy(() => import('./topics/TrigRatios').then((m) => ({ default: m.TrigRatios })))
// Grade 11
const Annuities = lazy(() => import('./topics/Annuities').then((m) => ({ default: m.Annuities })))
const Sequences = lazy(() => import('./topics/Sequences').then((m) => ({ default: m.Sequences })))
const ArithmeticSeries = lazy(() => import('./topics/ArithmeticSeries').then((m) => ({ default: m.ArithmeticSeries })))
const CompoundInterest = lazy(() => import('./topics/CompoundInterest').then((m) => ({ default: m.CompoundInterest })))
const Exponential = lazy(() => import('./topics/Exponential').then((m) => ({ default: m.Exponential })))
const Functions = lazy(() => import('./topics/Functions').then((m) => ({ default: m.Functions })))
const GeometricSeries = lazy(() => import('./topics/GeometricSeries').then((m) => ({ default: m.GeometricSeries })))
const InverseFunctions = lazy(() => import('./topics/InverseFunctions').then((m) => ({ default: m.InverseFunctions })))
const PascalsTriangle = lazy(() => import('./topics/PascalsTriangle').then((m) => ({ default: m.PascalsTriangle })))
const SineCosineLaw = lazy(() => import('./topics/SineCosineLaw').then((m) => ({ default: m.SineCosineLaw })))
const Sinusoidal = lazy(() => import('./topics/Sinusoidal').then((m) => ({ default: m.Sinusoidal })))
const Transformations = lazy(() => import('./topics/Transformations').then((m) => ({ default: m.Transformations })))
const UnitCircle = lazy(() => import('./topics/UnitCircle').then((m) => ({ default: m.UnitCircle })))
// Grade 12 Advanced Functions
const FactorTheorem = lazy(() => import('./topics/FactorTheorem').then((m) => ({ default: m.FactorTheorem })))
const Polynomials = lazy(() => import('./topics/Polynomials').then((m) => ({ default: m.Polynomials })))
// Grade 12 Data Management
const MontyHall = lazy(() => import('./topics/MontyHall').then((m) => ({ default: m.MontyHall })))
const Limits = lazy(() => import('./topics/Limits').then((m) => ({ default: m.Limits })))
const Rational = lazy(() => import('./topics/Rational').then((m) => ({ default: m.Rational })))
const Radians = lazy(() => import('./topics/Radians').then((m) => ({ default: m.Radians })))
const CompoundAngles = lazy(() => import('./topics/CompoundAngles').then((m) => ({ default: m.CompoundAngles })))
const Logarithms = lazy(() => import('./topics/Logarithms').then((m) => ({ default: m.Logarithms })))
const RatesOfChange = lazy(() => import('./topics/RatesOfChange').then((m) => ({ default: m.RatesOfChange })))
const LogScales = lazy(() => import('./topics/LogScales').then((m) => ({ default: m.LogScales })))
const CompositeFunctions = lazy(() => import('./topics/CompositeFunctions').then((m) => ({ default: m.CompositeFunctions })))
const FirstPrinciples = lazy(() => import('./topics/FirstPrinciples').then((m) => ({ default: m.FirstPrinciples })))
const PowerRule = lazy(() => import('./topics/PowerRule').then((m) => ({ default: m.PowerRule })))
const CurveSketching = lazy(() => import('./topics/CurveSketching').then((m) => ({ default: m.CurveSketching })))
const NumberE = lazy(() => import('./topics/NumberE').then((m) => ({ default: m.NumberE })))
const LinesPlanes = lazy(() => import('./topics/LinesPlanes').then((m) => ({ default: m.LinesPlanes })))
const Vectors = lazy(() => import('./topics/Vectors').then((m) => ({ default: m.Vectors })))
const RelatedRates = lazy(() => import('./topics/RelatedRates').then((m) => ({ default: m.RelatedRates })))
const Birthday = lazy(() => import('./topics/Birthday').then((m) => ({ default: m.Birthday })))
const ExpectedValue = lazy(() => import('./topics/ExpectedValue').then((m) => ({ default: m.ExpectedValue })))
const Binomial = lazy(() => import('./topics/Binomial').then((m) => ({ default: m.Binomial })))
const NormalCurve = lazy(() => import('./topics/NormalCurve').then((m) => ({ default: m.NormalCurve })))
const Optimization = lazy(() => import('./topics/Optimization').then((m) => ({ default: m.Optimization })))
const PermutationsCombinations = lazy(() => import('./topics/PermutationsCombinations').then((m) => ({ default: m.PermutationsCombinations })))
const Probability = lazy(() => import('./topics/Probability').then((m) => ({ default: m.Probability })))
// Grade 9 Physics
const ElectricalPower = lazy(() => import('./topics/ElectricalPower').then((m) => ({ default: m.ElectricalPower })))
const OhmsLaw = lazy(() => import('./topics/OhmsLaw').then((m) => ({ default: m.OhmsLaw })))
const NewtonsSecondLaw = lazy(() => import('./topics/NewtonsSecondLaw').then((m) => ({ default: m.NewtonsSecondLaw })))
const StandardDeviation = lazy(() => import('./topics/StandardDeviation').then((m) => ({ default: m.StandardDeviation })))
const Regression = lazy(() => import('./topics/Regression').then((m) => ({ default: m.Regression })))
const WorkEnergy = lazy(() => import('./topics/WorkEnergy').then((m) => ({ default: m.WorkEnergy })))
const Pulleys = lazy(() => import('./topics/Pulleys').then((m) => ({ default: m.Pulleys })))
const MotionGraphs = lazy(() => import('./topics/MotionGraphs').then((m) => ({ default: m.MotionGraphs })))
const KinematicEquations = lazy(() => import('./topics/KinematicEquations').then((m) => ({ default: m.KinematicEquations })))
const SeriesParallel = lazy(() => import('./topics/SeriesParallel').then((m) => ({ default: m.SeriesParallel })))
const StaticElectricity = lazy(() => import('./topics/StaticElectricity').then((m) => ({ default: m.StaticElectricity })))

/** slug (from src/topics.ts) → page component */
const PAGES: Record<string, ReactNode> = {
  pythagoras: <Pythagoras />,
  'angle-sum': <AngleSum />,
  slope: <Slope />,
  'circle-area': <CircleArea />,
  'area-volume': <AreaVolume />,
  'linear-systems': <LinearSystems />,
  'algebra-tiles': <AlgebraTiles />,
  'completing-square': <CompletingSquare />,
  'quadratic-formula': <QuadraticFormula />,
  'trig-ratios': <TrigRatios />,
  functions: <Functions />,
  transformations: <Transformations />,
  'inverse-functions': <InverseFunctions />,
  exponential: <Exponential />,
  sequences: <Sequences />,
  'arithmetic-series': <ArithmeticSeries />,
  'geometric-series': <GeometricSeries />,
  'compound-interest': <CompoundInterest />,
  annuities: <Annuities />,
  'pascals-triangle': <PascalsTriangle />,
  'unit-circle': <UnitCircle />,
  'sine-cosine-law': <SineCosineLaw />,
  sinusoidal: <Sinusoidal />,
  'permutations-combinations': <PermutationsCombinations />,
  probability: <Probability />,
  polynomials: <Polynomials />,
  'factor-theorem': <FactorTheorem />,
  'monty-hall': <MontyHall />,
  limits: <Limits />,
  'rational-functions': <Rational />,
  radians: <Radians />,
  'compound-angles': <CompoundAngles />,
  logarithms: <Logarithms />,
  'rates-of-change': <RatesOfChange />,
  'composite-functions': <CompositeFunctions />,
  'log-scales': <LogScales />,
  'first-principles': <FirstPrinciples />,
  'power-rule': <PowerRule />,
  'related-rates': <RelatedRates />,
  'curve-sketching': <CurveSketching />,
  'number-e': <NumberE />,
  vectors: <Vectors />,
  'lines-planes': <LinesPlanes />,
  'birthday-paradox': <Birthday />,
  'expected-value': <ExpectedValue />,
  'binomial-distribution': <Binomial />,
  'normal-curve': <NormalCurve />,
  optimization: <Optimization />,
  'static-electricity': <StaticElectricity />,
  'ohms-law': <OhmsLaw />,
  'motion-graphs': <MotionGraphs />,
  'newtons-second-law': <NewtonsSecondLaw />,
  pulleys: <Pulleys />,
  'work-energy': <WorkEnergy />,
  'standard-deviation': <StandardDeviation />,
  'correlation-regression': <Regression />,
  'kinematic-equations': <KinematicEquations />,
  'series-parallel': <SeriesParallel />,
  'electrical-power': <ElectricalPower />,
}

export default function App() {
  return (
    <HashRouter>
      <Routes>
        {/* a printable page: no site header or footer around it */}
        <Route path="worksheet/:set" element={<Suspense fallback={null}><WorksheetPage /></Suspense>} />
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          {Object.entries(PAGES).map(([slug, page]) => (
            <Route key={slug} path={slug} element={page} />
          ))}
          <Route path="practice" element={<PracticeHub />} />
          <Route path="mistakes" element={<MistakesPage />} />
          <Route path="proofs/:course?/:id?" element={<OldProof />} />
          <Route path="test" element={<TestPlanPage />} />
          <Route path="practice/:set" element={<PracticePage />} />
          <Route path="*" element={<Home />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}
